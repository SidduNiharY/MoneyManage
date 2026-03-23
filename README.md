# 💰 MoneyManage — Smart UPI Expense Tracker

An AI-powered money management application that automatically categorizes your UPI transaction history. Upload your Google Pay, PhonePe, or Paytm CSV exports and get instant spending insights with beautiful visualizations.

## ✨ Features

- **CSV Upload** — Drag-and-drop your UPI transaction export (Google Pay, PhonePe, Paytm, etc.)
- **AI Categorization** — Automatically categorizes transactions by merchant name using Google Gemini AI (with rule-based fallback)
- **Dashboard** — Overview of total spending, category breakdown (pie chart), monthly trend (bar chart), recent transactions
- **Analytics** — Deep dive into spending patterns with category distribution, horizontal bar charts, and category detail cards
- **Transactions** — Searchable, paginated transaction list with category badges
- **Secure Auth** — JWT-based authentication with signup/login
- **Dark Mode UI** — Premium dark theme with glassmorphism, gradient accents, and smooth Framer Motion animations

## 🏗️ Architecture

```
MoneyManage App/
├── frontend/          # Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
├── backend/           # Spring Boot 3.4 (Java 21, Spring Security, JPA)
├── ai-service/        # Python FastAPI (LangChain + Google Gemini)
├── docker-compose.yml # Orchestration (PostgreSQL, Backend, AI, Frontend)
└── sample_transactions.csv
```

**Flow:** Frontend → Spring Boot REST API → Python AI Service (parse CSV + categorize merchants) → PostgreSQL

## 🚀 Quick Start

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) & Docker Compose
- [Google Gemini API Key](https://aistudio.google.com/apikey) (optional — rule-based fallback works without it)

### Run with Docker

```bash
# 1. Clone the repo
git clone <repo-url> && cd "MoneyManage App"

# 2. Set your Gemini API key (optional)
export GOOGLE_API_KEY=your-api-key-here

# 3. Start all services
docker-compose up --build

# 4. Open http://localhost:3000
```

### Services

| Service       | URL                    | Description              |
|---------------|------------------------|--------------------------|
| Frontend      | http://localhost:3000   | Next.js web app          |
| Backend API   | http://localhost:8080   | Spring Boot REST API     |
| AI Service    | http://localhost:8000   | FastAPI categorizer      |
| PostgreSQL    | localhost:5432          | Database                 |

## 🔧 Local Development (Without Docker)

### 1. Database
```bash
# Start PostgreSQL (via Docker or local install)
docker run -d --name moneymanage-db \
  -e POSTGRES_DB=moneymanage \
  -e POSTGRES_USER=moneymanage \
  -e POSTGRES_PASSWORD=moneymanage123 \
  -p 5432:5432 postgres:16-alpine
```

### 2. Backend (Java 21 required)
```bash
cd backend
export JAVA_HOME=/path/to/java21  # if not default
./gradlew bootRun --no-daemon
# Runs on http://localhost:8080
```

### 3. AI Service (Python 3.9+ required)
```bash
cd ai-service
pip install -r requirements.txt
export GOOGLE_API_KEY=your-api-key-here  # optional
uvicorn main:app --port 8000
# Runs on http://localhost:8000
```

### 4. Frontend (Node.js 20+ required)
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:3000
```

## 📱 How to Export UPI Transactions

| App        | Steps                                                      |
|------------|-------------------------------------------------------------|
| Google Pay | Open → View all transactions → Export to CSV                |
| PhonePe    | Open → Transaction History → Download Statement             |
| Paytm      | Open → Passbook → Download Statement as CSV                 |

A sample file (`sample_transactions.csv`) is included for testing.

## 🧪 Running Tests

### Backend
```bash
cd backend
JAVA_HOME=/path/to/java21 ./gradlew test --no-daemon
```

### AI Service
```bash
cd ai-service
pip install pytest httpx
python -m pytest tests/ -v
```

### Frontend
```bash
cd frontend
npm run build    # Verifies TypeScript + build
```

## 🔑 Environment Variables

| Variable                    | Service   | Default                  | Description                        |
|-----------------------------|-----------|---------------------------|------------------------------------|
| `GOOGLE_API_KEY`            | AI        | —                         | Google Gemini API key (optional)   |
| `SPRING_DATASOURCE_URL`    | Backend   | `jdbc:postgresql://...`   | PostgreSQL connection URL          |
| `SPRING_DATASOURCE_USERNAME`| Backend  | `moneymanage`             | DB username                        |
| `SPRING_DATASOURCE_PASSWORD`| Backend  | `moneymanage123`          | DB password                        |
| `JWT_SECRET`                | Backend   | (built-in default)        | JWT signing secret                 |
| `AI_SERVICE_URL`            | Backend   | `http://localhost:8000`   | Python AI service URL              |
| `NEXT_PUBLIC_API_URL`       | Frontend  | `http://localhost:8080`   | Backend API URL                    |

## 📂 API Endpoints

### Auth
| Method | Endpoint            | Auth | Description               |
|--------|---------------------|------|---------------------------|
| POST   | `/api/auth/signup`  | No   | Register new user         |
| POST   | `/api/auth/login`   | No   | Login, returns JWT token  |
| GET    | `/api/auth/me`      | Yes  | Get current user profile  |

### Transactions
| Method | Endpoint                    | Auth | Description                       |
|--------|-----------------------------|------|-----------------------------------|
| POST   | `/api/transactions/upload`  | Yes  | Upload CSV for AI categorization |
| GET    | `/api/transactions`         | Yes  | List transactions (paged)        |
| GET    | `/api/transactions/dashboard`| Yes | Dashboard summary data           |

### Categories
| Method | Endpoint           | Auth | Description        |
|--------|--------------------|------|--------------------|
| GET    | `/api/categories`  | Yes  | List all categories|

### AI Service
| Method | Endpoint          | Description                    |
|--------|--------------------|--------------------------------|
| POST   | `/api/parse`       | Parse CSV file                |
| POST   | `/api/categorize`  | Categorize merchant names     |
| GET    | `/api/health`      | Health check                  |

## 🛠️ Tech Stack

| Layer      | Technology                                    |
|------------|-----------------------------------------------|
| Frontend   | Next.js 16, TypeScript, Tailwind CSS v4, Framer Motion, Recharts |
| Backend    | Spring Boot 3.4, Java 21, Spring Security, JPA, JWT |
| AI Service | Python, FastAPI, LangChain, Google Gemini     |
| Database   | PostgreSQL 16                                 |
| DevOps     | Docker, Docker Compose                        |

---

Built with ❤️ for smarter spending
