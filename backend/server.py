from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT and Password settings
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ==================== Models ====================

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    full_name: str
    role: Literal["HR", "ADMIN", "CANDIDATE"]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: Literal["HR", "ADMIN", "CANDIDATE"] = "HR"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class Decision(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    decision_type: Literal["HIRE", "REJECT", "SHORTLIST", "PROMOTION", "PERFORMANCE_ACTION"]
    candidate_name: str
    candidate_email: str
    position: str
    department: str
    ai_proposal: str
    ai_confidence: float  # 0-1
    risk_level: Literal["LOW", "MEDIUM", "HIGH"]
    risk_indicators: List[str]
    status: Literal["PENDING", "AUTHORIZED", "MODIFIED", "PAUSED", "REJECTED"]
    assigned_to: str  # user id
    assigned_to_name: str
    authorized_by: Optional[str] = None
    authorized_by_name: Optional[str] = None
    justification: Optional[str] = None
    final_decision: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    authorized_at: Optional[datetime] = None

class DecisionCreate(BaseModel):
    decision_type: Literal["HIRE", "REJECT", "SHORTLIST", "PROMOTION", "PERFORMANCE_ACTION"]
    candidate_name: str
    candidate_email: str
    position: str
    department: str
    ai_proposal: str
    ai_confidence: float
    risk_level: Literal["LOW", "MEDIUM", "HIGH"]
    risk_indicators: List[str]
    assigned_to: str
    assigned_to_name: str

class DecisionAuthorize(BaseModel):
    action: Literal["APPROVE", "MODIFY", "PAUSE", "REJECT"]
    justification: str
    final_decision: Optional[str] = None

class AuditLog(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    action: str
    user_id: str
    user_name: str
    user_role: str
    decision_id: Optional[str] = None
    details: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Feedback(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    candidate_email: str
    decision_id: str
    message: str
    feedback_type: Literal["APPEAL", "FEEDBACK", "CLARIFICATION"]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FeedbackCreate(BaseModel):
    candidate_email: str
    decision_id: str
    message: str
    feedback_type: Literal["APPEAL", "FEEDBACK", "CLARIFICATION"]

# ==================== Auth Utilities ====================

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Could not validate credentials")
    
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return User(**user)

async def create_audit_log(action: str, user: User, decision_id: Optional[str], details: str):
    audit = AuditLog(
        action=action,
        user_id=user.id,
        user_name=user.full_name,
        user_role=user.role,
        decision_id=decision_id,
        details=details
    )
    doc = audit.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.audit_logs.insert_one(doc)

# ==================== Auth Endpoints ====================

@api_router.post("/auth/register", response_model=User)
async def register(user_create: UserCreate):
    existing = await db.users.find_one({"email": user_create.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = get_password_hash(user_create.password)
    user = User(
        email=user_create.email,
        full_name=user_create.full_name,
        role=user_create.role
    )
    
    user_doc = user.model_dump()
    user_doc['hashed_password'] = hashed_password
    user_doc['created_at'] = user_doc['created_at'].isoformat()
    
    await db.users.insert_one(user_doc)
    return user

@api_router.post("/auth/login", response_model=Token)
async def login(user_login: UserLogin):
    user_doc = await db.users.find_one({"email": user_login.email}, {"_id": 0})
    if not user_doc or not verify_password(user_login.password, user_doc['hashed_password']):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    user_doc.pop('hashed_password', None)
    if isinstance(user_doc['created_at'], str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    user = User(**user_doc)
    access_token = create_access_token(data={"sub": user.id})
    
    return Token(access_token=access_token, token_type="bearer", user=user)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

# ==================== Decision Endpoints ====================

@api_router.post("/decisions", response_model=Decision)
async def create_decision(decision_create: DecisionCreate, current_user: User = Depends(get_current_user)):
    if current_user.role not in ["HR", "ADMIN"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    decision = Decision(
        **decision_create.model_dump(),
        status="PENDING"
    )
    
    doc = decision.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.decisions.insert_one(doc)
    
    await create_audit_log(
        action="DECISION_CREATED",
        user=current_user,
        decision_id=decision.id,
        details=f"Created {decision.decision_type} decision for {decision.candidate_name}"
    )
    
    return decision

@api_router.get("/decisions", response_model=List[Decision])
async def get_decisions(
    status: Optional[str] = None,
    my_queue: bool = False,
    current_user: User = Depends(get_current_user)
):
    query = {}
    
    if my_queue and current_user.role in ["HR", "ADMIN"]:
        query["assigned_to"] = current_user.id
    
    if status:
        query["status"] = status
    
    decisions = await db.decisions.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    
    for dec in decisions:
        if isinstance(dec['created_at'], str):
            dec['created_at'] = datetime.fromisoformat(dec['created_at'])
        if dec.get('authorized_at') and isinstance(dec['authorized_at'], str):
            dec['authorized_at'] = datetime.fromisoformat(dec['authorized_at'])
    
    return decisions

@api_router.get("/decisions/{decision_id}", response_model=Decision)
async def get_decision(decision_id: str, current_user: User = Depends(get_current_user)):
    decision = await db.decisions.find_one({"id": decision_id}, {"_id": 0})
    if not decision:
        raise HTTPException(status_code=404, detail="Decision not found")
    
    if isinstance(decision['created_at'], str):
        decision['created_at'] = datetime.fromisoformat(decision['created_at'])
    if decision.get('authorized_at') and isinstance(decision['authorized_at'], str):
        decision['authorized_at'] = datetime.fromisoformat(decision['authorized_at'])
    
    return Decision(**decision)

@api_router.post("/decisions/{decision_id}/authorize", response_model=Decision)
async def authorize_decision(
    decision_id: str,
    authorize: DecisionAuthorize,
    current_user: User = Depends(get_current_user)
):
    if current_user.role not in ["HR", "ADMIN"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    decision = await db.decisions.find_one({"id": decision_id}, {"_id": 0})
    if not decision:
        raise HTTPException(status_code=404, detail="Decision not found")
    
    status_map = {
        "APPROVE": "AUTHORIZED",
        "MODIFY": "MODIFIED",
        "PAUSE": "PAUSED",
        "REJECT": "REJECTED"
    }
    
    update_data = {
        "status": status_map[authorize.action],
        "authorized_by": current_user.id,
        "authorized_by_name": current_user.full_name,
        "justification": authorize.justification,
        "authorized_at": datetime.now(timezone.utc).isoformat()
    }
    
    if authorize.final_decision:
        update_data["final_decision"] = authorize.final_decision
    
    await db.decisions.update_one({"id": decision_id}, {"$set": update_data})
    
    await create_audit_log(
        action=f"DECISION_{authorize.action}",
        user=current_user,
        decision_id=decision_id,
        details=f"{authorize.action} decision for {decision['candidate_name']}: {authorize.justification}"
    )
    
    updated_decision = await db.decisions.find_one({"id": decision_id}, {"_id": 0})
    if isinstance(updated_decision['created_at'], str):
        updated_decision['created_at'] = datetime.fromisoformat(updated_decision['created_at'])
    if updated_decision.get('authorized_at'):
        updated_decision['authorized_at'] = datetime.fromisoformat(updated_decision['authorized_at'])
    
    return Decision(**updated_decision)

# ==================== Audit Endpoints ====================

@api_router.get("/audit-logs", response_model=List[AuditLog])
async def get_audit_logs(current_user: User = Depends(get_current_user)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    logs = await db.audit_logs.find({}, {"_id": 0}).sort("timestamp", -1).limit(500).to_list(500)
    
    for log in logs:
        if isinstance(log['timestamp'], str):
            log['timestamp'] = datetime.fromisoformat(log['timestamp'])
    
    return logs

# ==================== Feedback Endpoints ====================

@api_router.post("/feedback", response_model=Feedback)
async def submit_feedback(feedback_create: FeedbackCreate):
    feedback = Feedback(**feedback_create.model_dump())
    doc = feedback.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.feedback.insert_one(doc)
    return feedback

@api_router.get("/feedback", response_model=List[Feedback])
async def get_feedback(current_user: User = Depends(get_current_user)):
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    feedback_list = await db.feedback.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    
    for fb in feedback_list:
        if isinstance(fb['created_at'], str):
            fb['created_at'] = datetime.fromisoformat(fb['created_at'])
    
    return feedback_list

# ==================== Candidate Status Endpoint ====================

@api_router.get("/candidate/status/{email}")
async def get_candidate_status(email: str):
    decisions = await db.decisions.find(
        {"candidate_email": email},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    
    # Sanitize for candidate view
    sanitized = []
    for dec in decisions:
        if isinstance(dec['created_at'], str):
            dec['created_at'] = datetime.fromisoformat(dec['created_at'])
        
        sanitized.append({
            "id": dec["id"],
            "position": dec["position"],
            "department": dec["department"],
            "status": dec["status"],
            "decision_type": dec["decision_type"],
            "created_at": dec["created_at"],
            "explanation": dec.get("justification", "Your application is being reviewed.") if dec["status"] != "PENDING" else "Your application is under review."
        })
    
    return sanitized

# ==================== Stats Endpoint ====================

@api_router.get("/stats")
async def get_stats(current_user: User = Depends(get_current_user)):
    if current_user.role not in ["HR", "ADMIN"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    total_decisions = await db.decisions.count_documents({})
    pending_decisions = await db.decisions.count_documents({"status": "PENDING"})
    my_pending = await db.decisions.count_documents({"assigned_to": current_user.id, "status": "PENDING"})
    high_risk_pending = await db.decisions.count_documents({"risk_level": "HIGH", "status": "PENDING"})
    
    return {
        "total_decisions": total_decisions,
        "pending_decisions": pending_decisions,
        "my_pending": my_pending,
        "high_risk_pending": high_risk_pending
    }

# Include the router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    print(f"🚀 Backend server starting on http://localhost:{port}")
    uvicorn.run(app, host="0.0.0.0", port=port)
