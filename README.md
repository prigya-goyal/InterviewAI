# 🚀 InterviewAI – AI-Powered Coding Interview Preparation Platform


> A full-stack AI-powered interview preparation platform.

[![CI](https://github.com/prigya-goyal/InterviewAI/actions/workflows/ci.yml/badge.svg)](https://github.com/prigya-goyal/InterviewAI/actions/workflows/ci.yml)

🔗 **Live Demo:** [InterviewAI](https://interviewai-p7fm.onrender.com/). Click **Try the demo**, no sign-up needed. The first load can take about a minute because the free server sleeps when idle.

<p align="center">

### Build • Practice • Analyze • Improve

A coding interview preparation platform that helps software engineering candidates master technical interviews through AI-driven mock interviews, coding practice, company-specific preparation, contests, analytics, and personalized learning roadmaps.

**Built with React, TypeScript, Node.js, Express, MongoDB, the Gemini API and a Judge0-compatible execution API.**

</p>

---

# 📖 Overview

InterviewAI is a full-stack coding interview preparation platform inspired by modern interview ecosystems such as **LeetCode**, **HackerRank**, and **Interviewing.io**. It combines an online coding environment, AI-powered interview simulation, performance analytics, coding contests, gamification, and personalized learning into a single platform.

The project has separate frontend and backend applications, JWT authentication, REST APIs, MongoDB for data persistence, and integrations with Gemini (OpenAI as an optional backup) and a Judge0-compatible code execution API.

---

# ✨ Highlights

- 🤖 AI-Powered Mock Interviews
- 💻 Online Code Editor with Sandboxed Execution
- 📊 Advanced Performance Analytics
- 🏢 Company-Specific Interview Preparation
- 🏆 Coding Contests & Leaderboards
- 🧠 AI Roadmap Generator
- 📄 AI Resume Analysis
- 🔐 Secure JWT Authentication
- 🌙 Responsive Dark UI
- 👀 One-Click Demo Account, No Sign-Up
- 🧪 Automated tests with GitHub Actions

 ---

# ✨ Features

## 🤖 AI Interview Assistant

- AI-powered technical & HR mock interviews
- Interactive interview chat
- AI-generated interview evaluation
- Strengths & weaknesses analysis
- Personalized improvement suggestions
- Scores are capped when there are only a few detailed answers
- Voice input support using Web Speech API
- If the AI is unavailable, the app says so instead of inventing an answer or a score

---

## 💻 Coding Practice

- Monaco-powered online code editor
- Runs Python, JavaScript, C++ and Java on an external, Judge0-compatible sandbox (OnlineCompiler.io), never on the app server
- 25 built-in problems, from arrays and strings to trees, graphs and dynamic programming, with visible and hidden test cases, each with an explained solution
- A practice set of problems for each of 9 companies
- Topic-wise & difficulty-wise filtering
- Submission history
- AI explanation for submitted solutions

---

## 📊 Dashboard

- Problems solved tracker
- Interview statistics
- Accuracy tracking
- Daily streak system
- Weekly progress analytics
- Suggested unsolved problems

---

## 📈 Analytics

- Performance visualization
- Submission history
- Difficulty breakdown
- Weak topic analysis
- Activity heatmap
- AI-generated learning insights

---

## 🛣️ AI Roadmap Generator

- Personalized learning roadmap
- Skill gap analysis
- Topic recommendations
- Structured interview preparation

---

## 🏢 Company Preparation

- 6 coding problems per company, chosen by topic (not real interview questions)
- HR interview questions
- System Design interview preparation
- Curated interview roadmaps

---

## 🏆 Coding Contests

- Participate in coding contests
- Contest registration
- A new contest is created every week
- Contest leaderboards
- Performance evaluation

---

## 🥇 Gamification

- XP System
- Levels
- Daily Streaks
- Badges
- Achievements
- Global Leaderboard

---

## 👨‍💼 Admin Dashboard

- User Management
- Problem Management
- Contest Management
- Analytics Overview
- CRUD Operations

---

## 🔐 Authentication & Security

- JWT Authentication
- Secure Cookies
- Password reset by email (when SMTP is configured)
- Rate limits on login, AI and code execution
- Protected Routes
- Role-Based Authorization

---

## 🌙 User Experience

- Responsive Design
- Dark Theme
- Modern Dashboard
- Fast Search
- Clean UI
- Mobile Friendly

---

# 🏗️ System Architecture

```text
                   ┌────────────────────────────┐
                   │      React + Vite UI       │
                   └─────────────┬──────────────┘
                                 │
                       REST APIs
                                 │
                ┌────────────────▼────────────────┐
                │      Express.js Backend         │
                └────────────────┬────────────────┘
                                 │
       ┌─────────────────────────┼─────────────────────────┐
       ▼                         ▼                         ▼
   MongoDB               Gemini / OpenAI              Judge0 API
(Database)           (AI interviewer, reviews)    (Isolated execution)
```

---

# 🛠️ Tech Stack

## Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- Monaco Editor
- Recharts

---

## Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- REST APIs

---

## AI & External Services

- Gemini API (OpenAI as optional backup)
- OnlineCompiler.io (Judge0-compatible API)
- Nodemailer

---

# 📈 Project Statistics

| Category | Details |
|----------|---------|
| Architecture | Full Stack MERN |
| Frontend | React + TypeScript |
| Backend | Node.js + Express |
| Database | MongoDB |
| Authentication | JWT |
| AI Integration | Gemini API, OpenAI backup |
| Code Execution | Judge0-compatible API |
| Tests | Node test runner, GitHub Actions |
| UI | Tailwind CSS |

---

# 📂 Project Structure

```text
InterviewAI
│
├── interviewai
│   ├── backend
│   │   ├── src
│   │   │   ├── config
│   │   │   ├── controllers
│   │   │   ├── data          # built-in problems and their explained solutions
│   │   │   ├── middleware
│   │   │   ├── models
│   │   │   ├── routes
│   │   │   ├── services
│   │   │   └── utils
│   │   ├── test
│   │   └── server.js
│   │
│   ├── frontend
│   │   └── src
│   │       ├── components
│   │       ├── context
│   │       ├── hooks
│   │       ├── pages
│   │       ├── services
│   │       ├── types
│   │       └── App.tsx
│   │
│   └── images
│
├── .github/workflows         # automated checks
├── render.yaml               # deployment settings
└── README.md
```

---

# 🚀 Getting Started

## 1️⃣ Clone Repository

```bash
git clone https://github.com/prigya-goyal/InterviewAI.git
cd InterviewAI/interviewai
```

---

## 2️⃣ Backend Setup

```bash
cd backend
cp .env.example .env

# Configure your environment variables:
# MONGO_URI
# JWT_SECRET
# GEMINI_API_KEY
# JUDGE0_API_KEY

npm install
npm run dev   # also adds the built-in problems
```

Backend runs on:

```
http://localhost:5000
```

---

## 3️⃣ Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs on:

```
http://localhost:5173
```

---

## 4️⃣ Admin Access

New accounts are never admins. After signing up, run this in the backend folder:

```bash
npm run make-admin -- you@example.com
```

---

# 🔑 Environment Variables

Create a `.env` file inside the backend directory.

```env
NODE_ENV=development
PORT=5000

MONGO_URI=

JWT_SECRET=

GEMINI_API_KEY=
OPENAI_API_KEY=

JUDGE0_API_URL=https://api.onlinecompiler.io/api/judge0
JUDGE0_API_KEY=

SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
```

---

# 🧪 Testing

```bash
cd interviewai/backend
npm test
```

There are more than 140 automated tests. They check that:

- reference solutions for all 25 problems are accepted by the judge
- wrong answers, crashes and endless loops are reported correctly
- the AI features report an error when the AI is down, instead of making up a result
- login, submissions, analytics and demo accounts work against a real MongoDB database

The database tests need `TEST_MONGO_URI` and are skipped without it. GitHub Actions runs everything on every push.

---

# ☁️ Deployment

The app runs on Render, with MongoDB Atlas as the database. `render.yaml` describes the service, and every push to `main` deploys a new version.

---

# ✅ Implemented Features

✔ JWT Authentication

✔ AI Mock Interviews

✔ Coding Practice Platform

✔ Sandboxed Code Execution

✔ AI Code Review

✔ Resume Analysis

✔ Company Preparation

✔ Coding Contests

✔ Analytics Dashboard

✔ AI Roadmap Generator

✔ XP & Achievement System

✔ Leaderboards

✔ Admin Dashboard

✔ Dark Theme

✔ Responsive Design

✔ Automated tests

---

# 🔧 Problems I Fixed

- **Candidate code could run on the app server.** When Judge0 failed, code was executed locally, where it could read secrets such as the database password. Code now only runs in the external sandbox, and a test checks that the server has no way to execute code.
- **Made-up results.** If a service failed, the app accepted wrong code and gave everyone the same interview score. It now reports the failure and saves nothing.
- **Correct solutions failed on Judge0.** The candidate's function was sent without anything to call it. A driver is now generated for each language and checked against reference solutions.
- **The first person to sign up became an admin.** Admins are now created only with a command.
- **Very short interviews scored 95 out of 100.** Asking the AI to be stricter did not help. The highest possible score now depends on the number of detailed answers, and the results page explains the limit.

---

# ⚠️ Known Limitations

- Code execution depends on an external service and its free-plan limits.
- Interview scores come from an AI model. Treat them as feedback, not as a real assessment.

---

# 💡 Engineering Highlights

- Modular MERN Architecture
- RESTful API Design
- MVC Backend Architecture
- Component-Based Frontend
- Secure JWT Authentication
- Protected Routes
- One generated program per submission, so all test cases cost a single Judge0 call
- Environment-Based Configuration
- Clean Folder Structure

---

# 📸 Application Preview

### 🔐 Login
![](interviewai/images/login.png)

### 🏠 Dashboard
![](interviewai/images/dashboard.png)

### 💻 Coding Practice
![](interviewai/images/coding-practice.png)

### 🤖 AI Interview
![](interviewai/images/ai-interview.png)

### 📊 Analytics
![](interviewai/images/analytics.png)

### 🏢 Companies
![](interviewai/images/companies.png)

### 🏆 Coding Contests
![](interviewai/images/contests.png)

### 🥇 Leaderboard
![](interviewai/images/leaderboard.png)

### 🗺️ AI Roadmap
![](interviewai/images/roadmap.png)

### ⚙️ Admin Panel
![](interviewai/images/admin-panel.png)

---

# 🚀 Future Enhancements

- AI Resume Builder
- ATS Resume Checker
- Voice-Based AI Interviewer
- Video Interview Simulation
- AI Career Coach
- Docker Deployment
- Kubernetes Deployment
- Mobile Application
- Microservices Architecture

---

# 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create your feature branch

```bash
git checkout -b feature-name
```

3. Commit your changes

```bash
git commit -m "Add new feature"
```

4. Push to GitHub

```bash
git push origin feature-name
```

5. Open a Pull Request

---

# 📜 License

This project is licensed under the [MIT License](LICENSE).

---

# 👩‍💻 Author

## Prigya Goyal

**B.Tech Computer Engineering Student**

GitHub: https://github.com/prigya-goyal

LinkedIn: https://www.linkedin.com/in/prigya-goyal-95aa79286/

---

