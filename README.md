## AI Resume Intelligence Platform

End-to-end, production-ready AI platform that:

- Parses resumes (PDF/DOCX)
- Analyzes job descriptions
- Computes ATS-aligned scores using XGBoost + engineered features
- Computes Sentence-BERT & TF-IDF cosine similarity
- Generates deterministic, ATS-safe improvement suggestions (skills, keywords, bullet rewrites)

### Architecture

- **Frontend**: React (Vite), Tailwind CSS, Redux Toolkit, Axios
- **Backend**: Node.js, Express, Prisma ORM, PostgreSQL, JWT auth
- **ML Service**: FastAPI, Sentence-BERT, TF-IDF, XGBoost
- **Infra**: Docker, Docker Compose, Nginx (serves frontend & proxies `/api`), AWS-ready

---

### 1. Prerequisites

- Docker and Docker Compose installed
- (Optional for local dev) Node.js 20+, Python 3.11+

---

### 2. Configuration

Copy the environment template:

```bash
cp .env.example .env
```

Adjust values as needed (e.g., `JWT_SECRET`, DB credentials, CORS origin).

The backend uses:

- `DATABASE_URL` to connect to Postgres
- `ML_SERVICE_URL` to reach the ML microservice inside Docker (`http://ml-service:8000`)

---

### 3. Run with Docker Compose (recommended)

From the repo root:

```bash
docker compose build
docker compose up -d
```

Services:

- **web**: Nginx on `http://localhost` serving the React app and proxying `/api` to the backend
- **backend**: Node.js + Express on internal `backend:4000`
- **ml-service**: FastAPI ML microservice on internal `ml-service:8000`
- **postgres**: PostgreSQL database

On first start, Prisma migrations are applied automatically in the backend container.

Access the app in your browser:

```text
http://localhost
```

---

### 4. Local development (without Docker)

#### 4.1 Start Postgres

Run Postgres however you like, e.g. via Docker:

```bash
docker run --name ai-resume-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=ai_resume_intelligence \
  -p 5432:5432 \
  -d postgres:16-alpine
```

Update `backend/.env` accordingly (same format as `.env.example`).

#### 4.2 ML Service

```bash
cd ml-service
python -m venv .venv
# Windows:
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### 4.3 Backend

```bash
cd backend
cp .env.example .env    # ensure DATABASE_URL and ML_SERVICE_URL are set
npm install
npx prisma generate
npx prisma migrate dev --name init

npm run dev
# Backend listens on http://localhost:4000
```

#### 4.4 Frontend

```bash
cd frontend
npm install
npm run dev
# Frontend listens on http://localhost:5173
```

In `frontend`, create `.env` if needed:

```bash
VITE_API_BASE_URL=http://localhost:4000/api
```

---

### 5. Usage flow

1. **Register & login** in the UI.
2. **Upload resume** (PDF/DOCX).
   - Backend stores the file, calls ML `/api/v1/parse-resume` to extract text, and persists it.
3. **Paste job description** and save.
4. **Run analysis**.
   - Backend calls ML `/api/v1/analyze` with the stored resume text and JD.
   - ML service returns:
     - SBERT cosine similarity
     - TF-IDF cosine similarity
     - Engineered features (keyword overlap, skill coverage, section completeness, readability)
     - ATS score from XGBoost (0–100, deterministic)
     - Deterministic suggestions:
       - Missing skills (from curated vocabulary)
       - Missing keywords
       - Safe bullet rewrites (normalized wording only)
5. **Review results**:
   - Score card for ATS and similarity
   - Structured suggestions and feature breakdown

---

### 6. Production / AWS notes

- **Single-node Docker**:
  - Use the provided `docker-compose.yml` behind an AWS Load Balancer / reverse proxy.
- **Split services**:
  - Build and push images for `web`, `backend`, and `ml-service` to ECR.
  - Deploy to ECS/EKS or EC2, sharing a Postgres instance (RDS recommended).
- **Security**:
  - Set strong `JWT_SECRET`.
  - Restrict CORS origins.
  - Put Nginx (`web`) behind HTTPS (ALB, NLB, or an API Gateway).
- **Scaling**:
  - Scale `ml-service` separately if ATS analysis volume is high.
  - Use a managed Postgres (e.g., RDS) for reliability.

---

### 7. API overview

- **Auth**
  - `POST /api/auth/register`
  - `POST /api/auth/login`
- **Resumes**
  - `POST /api/resumes/upload` (multipart `file`)
  - `GET /api/resumes/:resumeId`
- **Job Descriptions**
  - `POST /api/jobs`
  - `GET /api/jobs/:jobId`
- **Analysis**
  - `POST /api/analysis` with `{ resumeId, jobId }`
  - `GET /api/analysis/:analysisId`

All authenticated endpoints expect `Authorization: Bearer <token>`.
