# TRAVIXA-AI: Location-Aware Multilingual Knowledge Assistant with Explainable AI

A full-stack AI assistant that provides **location-aware, multilingual information on Indian government schemes** using **Explainable AI (XAI)** and **Retrieval-Augmented Generation (RAG)**.

---

## 🚀 Features

* Multilingual support (English, Hindi, Telugu)
* Location-aware personalized responses
* Explainable AI with reasoning and sources
* RAG-based knowledge retrieval (ChromaDB)
* Voice + text interaction
* Modern UI using React + Tailwind CSS

---

## 📋 Prerequisites

* Python 3.9+
* Node.js 18+
* Groq API Key (https://console.groq.com)

---

## 🛠️ Installation

### 🔹 Backend Setup

```bash
cd backend

python -m venv venv
venv\Scripts\activate

pip install -r requirements.txt

copy .env.example .env
# Add your GROQ_API_KEY inside .env

python knowledge/ingest.py
python main.py
```

---

### 🔹 Frontend Setup

```bash
cd frontend

npm install
npm run dev
```

---

### 🔹 Access

* Frontend: http://localhost:3000
* Backend: http://localhost:8000
* API Docs: http://localhost:8000/docs

---

## 📁 Project Structure

```
TRAVIXA-AI/
├── backend/
│   ├── main.py
│   ├── agents/
│   ├── models/
│   ├── knowledge/
│   └── utils/
│
├── frontend/
│   ├── src/
│   └── package.json
│
└── README.md
```

---

## 🔌 API Endpoints

| Endpoint               | Method | Description          |
| ---------------------- | ------ | -------------------- |
| `/api/query`           | POST   | Process user query   |
| `/api/health`          | GET    | Health check         |
| `/api/schemes`         | GET    | List schemes         |
| `/api/detect-location` | POST   | Detect user location |

---

## 🌐 Supported Languages

| Language | Code |
| -------- | ---- |
| English  | en   |
| Hindi    | hi   |
| Telugu   | te   |

---

## 📊 Knowledge Base

Includes schemes from:

* Telangana
* Andhra Pradesh
* Central Government

---

## 🧠 Architecture

User Input → Language Detection → Location Processing → RAG Retrieval → LLM (Groq) → XAI Explanation → Response

---

## 🔧 Configuration

Create `.env` file:

```env
GROQ_API_KEY=your_api_key_here
DATABASE_URL=sqlite:///./travixa.db
DEBUG=True
```

---

## ⭐ Project Highlights

* Multilingual AI assistant using RAG + XAI
* Location-aware personalized responses
* Groq LLM integration
* Full-stack system (FastAPI + React)
* ChromaDB for semantic search

---
