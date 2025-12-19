# Hireverse - HR Decision Authorization Platform

A platform where AI-generated HR decisions are reviewed, ethically risk-checked, and explicitly authorized by humans. Every important decision is tied to a named human and a clear justification.

## Features

- **HR Dashboard** - Review AI proposals, authorize decisions with justifications
- **Decision Queue** - Manage pending decisions with risk indicators
- **Audit Logs** - Full traceability of all decisions (Admin only)
- **Candidate Portal** - Candidates can check application status and submit feedback

## Tech Stack

- **Frontend**: React 19, Tailwind CSS, React Router
- **Backend**: FastAPI, Motor (async MongoDB driver)
- **Database**: MongoDB

## Prerequisites

- Node.js 18+ 
- Python 3.10+
- MongoDB (local or cloud instance)

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Hireverse
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment (optional but recommended)
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r requirements.txt
```

Configure environment variables in `backend/.env`:

```env
MONGO_URL="mongodb://localhost:27017"
DB_NAME="hireverse"
CORS_ORIGINS="*"
JWT_SECRET_KEY="your-secret-key-change-in-production"
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install
```

Configure environment variables in `frontend/.env`:

```env
REACT_APP_BACKEND_URL=http://localhost:8000
```

### 4. Start MongoDB

Make sure MongoDB is running locally on port 27017, or update `MONGO_URL` to point to your MongoDB instance.

### 5. Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
python server.py
```
Backend runs at: http://localhost:8000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```
Frontend runs at: http://localhost:3000

## Usage

### For HR / Admin Users

1. Go to http://localhost:3000/login
2. Register a new account (select HR or Admin role)
3. Access the dashboard to review AI proposals and authorize decisions

### For Candidates

1. Go to http://localhost:3000/candidate-portal
2. Enter your email to check application status
3. Submit feedback or appeal decisions if needed

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |
| GET | /api/decisions | List decisions |
| POST | /api/decisions | Create decision |
| POST | /api/decisions/:id/authorize | Authorize decision |
| GET | /api/candidate/status/:email | Get candidate status |
| POST | /api/feedback | Submit feedback |
| GET | /api/audit-logs | Get audit logs (Admin) |
| GET | /api/stats | Get dashboard stats |

## Project Structure

```
Hireverse/
├── backend/
│   ├── server.py          # FastAPI application
│   ├── requirements.txt   # Python dependencies
│   ├── seed_data.py       # Sample data seeder
│   └── .env               # Backend config
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── App.js         # Main app with routing
│   │   └── App.css        # Global styles
│   ├── package.json
│   └── .env               # Frontend config
└── README.md
```

## User Roles

| Role | Access |
|------|--------|
| HR | Dashboard, My Queue, My Decisions |
| Admin | All HR features + Team Decisions, Audit Logs |
| Candidate | Candidate Portal (status check, feedback) |

## License

MIT
