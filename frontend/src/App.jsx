import { Routes, Route } from 'react-router-dom';
import PrivateRoute from './components/Common/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Documents from './pages/Documents';
import Chatbot from './pages/Chatbot';
import Summaries from './pages/Summaries';
import Quizzes from './pages/Quizzes';
import QuizDetail from './pages/QuizDetail';
import RevisionSheets from './pages/RevisionSheets';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/documents" element={<PrivateRoute><Documents /></PrivateRoute>} />
      <Route path="/chatbot" element={<PrivateRoute><Chatbot /></PrivateRoute>} />
      <Route path="/summaries" element={<PrivateRoute><Summaries /></PrivateRoute>} />
      <Route path="/quizzes" element={<PrivateRoute><Quizzes /></PrivateRoute>} />
      <Route path="/quizzes/:id" element={<PrivateRoute><QuizDetail /></PrivateRoute>} />
      <Route path="/revision-sheets" element={<PrivateRoute><RevisionSheets /></PrivateRoute>} />
      <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
      <Route path="/admin" element={<PrivateRoute adminOnly={true}><AdminDashboard /></PrivateRoute>} />
      <Route path="*" element={<Login />} />
    </Routes>
  );
}
