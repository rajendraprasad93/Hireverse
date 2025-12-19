import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
import uuid

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
db_name = os.environ.get('DB_NAME', 'test_database')

client = AsyncIOMotorClient(mongo_url)
db = client[db_name]

async def seed_database():
    print("Seeding database...")
    
    # Clear existing data
    await db.users.delete_many({})
    await db.decisions.delete_many({})
    await db.audit_logs.delete_many({})
    await db.feedback.delete_many({})
    
    # Create users
    users = [
        {
            "id": str(uuid.uuid4()),
            "email": "hr@company.com",
            "hashed_password": pwd_context.hash("password123"),
            "full_name": "Sarah Chen",
            "role": "HR",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "email": "admin@company.com",
            "hashed_password": pwd_context.hash("password123"),
            "full_name": "Michael Rodriguez",
            "role": "ADMIN",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "email": "hr2@company.com",
            "hashed_password": pwd_context.hash("password123"),
            "full_name": "Emma Thompson",
            "role": "HR",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    await db.users.insert_many(users)
    print(f"Created {len(users)} users")
    
    # Create sample decisions
    hr_user = users[0]
    hr_user_2 = users[2]
    
    decisions = [
        {
            "id": str(uuid.uuid4()),
            "decision_type": "HIRE",
            "candidate_name": "John Williams",
            "candidate_email": "john.williams@email.com",
            "position": "Senior Software Engineer",
            "department": "Engineering",
            "ai_proposal": "Strong technical background with 8 years of experience in Python and React. Excellent problem-solving skills demonstrated in technical interview. Team feedback is highly positive. Recommended for hire.",
            "ai_confidence": 0.92,
            "risk_level": "LOW",
            "risk_indicators": [],
            "status": "PENDING",
            "assigned_to": hr_user["id"],
            "assigned_to_name": hr_user["full_name"],
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "decision_type": "SHORTLIST",
            "candidate_name": "Maria Garcia",
            "candidate_email": "maria.garcia@email.com",
            "position": "Product Manager",
            "department": "Product",
            "ai_proposal": "Candidate shows strong product sense and leadership experience. However, gaps in technical knowledge may require additional training. Recommend shortlisting for further interviews.",
            "ai_confidence": 0.78,
            "risk_level": "MEDIUM",
            "risk_indicators": ["Technical knowledge gaps identified", "Limited experience in B2B products"],
            "status": "PENDING",
            "assigned_to": hr_user["id"],
            "assigned_to_name": hr_user["full_name"],
            "created_at": (datetime.now(timezone.utc) - timedelta(hours=2)).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "decision_type": "REJECT",
            "candidate_name": "Robert Johnson",
            "candidate_email": "robert.johnson@email.com",
            "position": "Data Scientist",
            "department": "Analytics",
            "ai_proposal": "Candidate does not meet minimum qualifications. Resume shows only 1 year of experience vs. 5 years required. Skills assessment score below threshold.",
            "ai_confidence": 0.65,
            "risk_level": "HIGH",
            "risk_indicators": [
                "Experience significantly below requirements",
                "Low confidence score",
                "Skills assessment failed",
                "May benefit from reconsideration based on other factors"
            ],
            "status": "PENDING",
            "assigned_to": hr_user["id"],
            "assigned_to_name": hr_user["full_name"],
            "created_at": (datetime.now(timezone.utc) - timedelta(hours=5)).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "decision_type": "PROMOTION",
            "candidate_name": "Lisa Anderson",
            "candidate_email": "lisa.anderson@company.com",
            "position": "Senior Marketing Manager",
            "department": "Marketing",
            "ai_proposal": "Employee has consistently exceeded performance targets for 3 consecutive years. Led 5 successful campaigns with measurable ROI increase. Peer reviews are excellent. Strong candidate for promotion.",
            "ai_confidence": 0.89,
            "risk_level": "LOW",
            "risk_indicators": [],
            "status": "AUTHORIZED",
            "assigned_to": hr_user_2["id"],
            "assigned_to_name": hr_user_2["full_name"],
            "authorized_by": hr_user_2["id"],
            "authorized_by_name": hr_user_2["full_name"],
            "justification": "I have reviewed Lisa's performance record and fully agree with the AI recommendation. Her contributions to the team have been exceptional, and she has demonstrated strong leadership qualities. Approving promotion effective next quarter.",
            "created_at": (datetime.now(timezone.utc) - timedelta(days=1)).isoformat(),
            "authorized_at": (datetime.now(timezone.utc) - timedelta(hours=20)).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "decision_type": "HIRE",
            "candidate_name": "David Kim",
            "candidate_email": "david.kim@email.com",
            "position": "UX Designer",
            "department": "Design",
            "ai_proposal": "Portfolio demonstrates strong design skills. Experience level matches requirements. Cultural fit appears good based on interview feedback.",
            "ai_confidence": 0.84,
            "risk_level": "LOW",
            "risk_indicators": [],
            "status": "PENDING",
            "assigned_to": hr_user_2["id"],
            "assigned_to_name": hr_user_2["full_name"],
            "created_at": (datetime.now(timezone.utc) - timedelta(hours=3)).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "decision_type": "PERFORMANCE_ACTION",
            "candidate_name": "Amanda White",
            "candidate_email": "amanda.white@company.com",
            "position": "Sales Representative",
            "department": "Sales",
            "ai_proposal": "Performance has declined over the past 2 quarters. Missing targets consistently. Recommend implementing a Performance Improvement Plan (PIP) with clear metrics and 90-day timeline.",
            "ai_confidence": 0.76,
            "risk_level": "MEDIUM",
            "risk_indicators": ["Sensitive employee relations issue", "Legal review may be needed"],
            "status": "MODIFIED",
            "assigned_to": hr_user["id"],
            "assigned_to_name": hr_user["full_name"],
            "authorized_by": hr_user["id"],
            "authorized_by_name": hr_user["full_name"],
            "justification": "While I agree performance has declined, I believe a 90-day PIP is too aggressive. Amanda has been with us for 5 years with a previously strong record. I recommend starting with coaching and mentorship for 60 days before formal PIP.",
            "final_decision": "Implement 60-day coaching program with weekly 1:1s and clear performance goals. If no improvement, proceed with formal PIP.",
            "created_at": (datetime.now(timezone.utc) - timedelta(days=2)).isoformat(),
            "authorized_at": (datetime.now(timezone.utc) - timedelta(days=1, hours=12)).isoformat()
        }
    ]
    
    await db.decisions.insert_many(decisions)
    print(f"Created {len(decisions)} decisions")
    
    # Create audit logs for authorized decisions
    audit_logs = [
        {
            "id": str(uuid.uuid4()),
            "action": "DECISION_CREATED",
            "user_id": hr_user_2["id"],
            "user_name": hr_user_2["full_name"],
            "user_role": "HR",
            "decision_id": decisions[3]["id"],
            "details": f"Created PROMOTION decision for {decisions[3]['candidate_name']}",
            "timestamp": (datetime.now(timezone.utc) - timedelta(days=1)).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "action": "DECISION_APPROVE",
            "user_id": hr_user_2["id"],
            "user_name": hr_user_2["full_name"],
            "user_role": "HR",
            "decision_id": decisions[3]["id"],
            "details": f"APPROVE decision for {decisions[3]['candidate_name']}: {decisions[3]['justification'][:100]}...",
            "timestamp": (datetime.now(timezone.utc) - timedelta(hours=20)).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "action": "DECISION_CREATED",
            "user_id": hr_user["id"],
            "user_name": hr_user["full_name"],
            "user_role": "HR",
            "decision_id": decisions[5]["id"],
            "details": f"Created PERFORMANCE_ACTION decision for {decisions[5]['candidate_name']}",
            "timestamp": (datetime.now(timezone.utc) - timedelta(days=2)).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "action": "DECISION_MODIFY",
            "user_id": hr_user["id"],
            "user_name": hr_user["full_name"],
            "user_role": "HR",
            "decision_id": decisions[5]["id"],
            "details": f"MODIFY decision for {decisions[5]['candidate_name']}: {decisions[5]['justification'][:100]}...",
            "timestamp": (datetime.now(timezone.utc) - timedelta(days=1, hours=12)).isoformat()
        }
    ]
    
    await db.audit_logs.insert_many(audit_logs)
    print(f"Created {len(audit_logs)} audit logs")
    
    print("\n=== Database Seeded Successfully ===")
    print("\nTest Accounts:")
    print("HR User: hr@company.com / password123")
    print("Admin User: admin@company.com / password123")
    print("HR User 2: hr2@company.com / password123")
    print("\nSample candidates: john.williams@email.com, maria.garcia@email.com, robert.johnson@email.com")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())
