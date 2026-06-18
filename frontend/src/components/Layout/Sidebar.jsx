import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, FileText, MessageSquare, BrainCircuit,
  ClipboardList, BookMarked, Settings, Shield
} from 'lucide-react';

const links = [
  { to: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { to: '/documents', label: 'Documents', icon: FileText },
  { to: '/chatbot', label: 'Assistant IA', icon: MessageSquare },
  { to: '/summaries', label: 'Resumes', icon: BrainCircuit },
  { to: '/quizzes', label: 'Quiz', icon: ClipboardList },
  { to: '/revision-sheets', label: 'Fiches de revision', icon: BookMarked },
  { to: '/profile', label: 'Profil', icon: Settings },
];

const adminLink = { to: '/admin', label: 'Administration', icon: Shield };

export default function Sidebar() {
  const { isAdmin } = useAuth();

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-60px)] p-4">
      <nav className="space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition ${
                isActive
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
          >
            <link.icon className="w-5 h-5" />
            {link.label}
          </NavLink>
        ))}
        {isAdmin() && (
          <NavLink
            to={adminLink.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition ${
                isActive
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
          >
            <adminLink.icon className="w-5 h-5" />
            {adminLink.label}
          </NavLink>
        )}
      </nav>
    </aside>
  );
}
