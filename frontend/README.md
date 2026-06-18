# Frontend — React 18 + Vite + Tailwind

## Installation

```bash
npm install
npm run dev
```

## Structure

```
src/
├── components/
│   ├── Common/       → Loading, PrivateRoute
│   └── Layout/       → Layout, Navbar, Sidebar
├── context/
│   └── AuthContext.jsx
├── pages/
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Dashboard.jsx
│   ├── Documents.jsx
│   ├── Chatbot.jsx
│   ├── Summaries.jsx
│   ├── Quizzes.jsx
│   ├── QuizDetail.jsx
│   ├── RevisionSheets.jsx
│   ├── Profile.jsx
│   └── AdminDashboard.jsx
└── services/
    ├── api.js
    ├── authService.js
    ├── documentService.js
    ├── summaryService.js
    ├── quizService.js
    ├── chatbotService.js
    └── revisionService.js
```

## Variables d'environnement

Copier `.env.example` vers `.env` :
```
VITE_API_URL=http://localhost:8000/api
```
