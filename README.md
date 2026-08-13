# FinSight: Understand Your Money. Make Better Decisions.

**FinSight** is an AI-assisted financial decision-support platform designed to help users evaluate their financial health, understand debt affordability, and make informed borrowing decisions through transparent, deterministic calculations and AI-driven explanations.

---

## The Problem
Many consumers take on loans without fully grasping the long-term impact on their monthly cash flow. Existing credit scores are a "black box," offering little actionable advice, while bank loan calculators rarely factor in a user's true monthly living expenses or emergency buffers. This leads to over-borrowing and financial stress.

## The Solution
FinSight provides a holistic, transparent view of a user's financial profile. It combines a **deterministic financial decision engine** (which calculates strict Debt-to-Income, Savings Rate, and Emergency Fund coverage metrics) with an **AI Explanation Layer** that helps users understand *why* they received their score in plain English.

## Why It Is Different
- **Transparent & Deterministic:** The core health and risk scores are calculated using fixed financial formulas, not an opaque AI model. 
- **Explainable AI:** Google Gemini is used exclusively as an explanation layer. It reads the deterministic output and translates it into actionable financial habits without overriding the math.
- **Holistic Cash-Flow Analysis:** Instead of just looking at credit history, FinSight looks at your actual disposable cash after housing, food, and utilities.

## Key Features
- **Financial Health & Risk Score:** 0-100 score based on a weighted matrix of debt burden, emergency savings, and income stability.
- **Explainable Decision Engine:** Detailed breakdown of factors driving the score (Positive/Negative impacts).
- **Loan Affordability Assessment:** Classifies proposed loans into actionable bands (Comfortably Affordable, Manageable with Caution, Stretched, Not Recommended).
- **Interactive What-If Simulator:** Dynamically recalculates EMI and affordability thresholds based on live inputs and personalized data presets.
- **FinSight AI Explanation:** A rich summary of strengths, areas to watch, and suggested next steps powered by Gemini.
- **Professional Dashboard:** Visualized insights using robust charts for Income/Expense distribution and EMI Burden.

---

## Architecture
**Frontend** (Next.js/React) &rarr; **API** (FastAPI) &rarr; **Decision Engine** (Pure Python) &rarr; **AI Explanation** (Google Gemini)

1. The user submits a financial profile via the multi-step React form.
2. The FastAPI backend validates the schema (Pydantic) and persists it to SQLite.
3. The Decision Engine processes the data and outputs a structured financial result.
4. The frontend routes to the Dashboard, hydrating the UI with the result and calling the AI Explanation endpoint asynchronously.

## Tech Stack
- **Frontend:** Next.js, React, Tailwind CSS, Recharts, Lucide Icons, React Hook Form, Zod.
- **Backend:** FastAPI, Python, SQLAlchemy, SQLite, Pydantic, Pytest.
- **AI Integration:** Google GenAI SDK (`google-genai`), Gemini 3.1 Flash Lite.

---

## Demo Instructions
For hackathon judging, FinSight includes built-in demo profiles to instantly experience the dashboard without filling out the form.
1. Start the application (see Local Setup).
2. On the landing page, click **"Try Healthy Demo"** or **"Try High-Risk Demo"**.
3. The system will automatically run the profile through the Decision Engine and load the Dashboard.
4. Play with the **Loan What-If Simulator** and read the **AI Explanation**.

## Local Setup

### 1. Clone the repository
```bash
git clone <repo-url>
cd FinSight
```

### 2. Start the Backend
```bash
cd backend
python -m venv venv
source venv/Scripts/activate  # (Windows: .\venv\Scripts\activate)
pip install -r requirements.txt
uvicorn app.main:app --reload
```
*The backend will run on `http://localhost:8000`.*

### 3. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
*The frontend will run on `http://localhost:3000`.*

## Environment Variables
In the `backend/` directory, copy `.env.example` to `.env` and set the following:
```
GEMINI_API_KEY="your_google_gemini_api_key"
GEMINI_MODEL="gemini-3.1-flash-lite"
BACKEND_CORS_ORIGINS="http://localhost:3000"
```
*Note: If `GEMINI_API_KEY` is missing, the application will gracefully fall back to a deterministic explanation and continue functioning flawlessly.*

---

## Safety & Limitations
**FinSight is an AI-assisted financial decision-support prototype.** 
Results are based on user-provided information and FinSight's own analytical framework. They are **not** a credit approval, a lending decision, or regulated financial advice. All AI outputs are bounded and strictly prevented from calculating financial metrics.

## Future Improvements
- Plaid/Account Aggregator API integration for automated transaction fetching.
- PostgreSQL migration for production-grade persistence.
- OAuth user authentication for saving historical assessments over time.
