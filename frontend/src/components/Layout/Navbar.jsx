import { useAuth } from '../../context/AuthContext';
import { BookOpen, LogOut, User } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-2 text-primary-700 font-bold text-xl">
        <BookOpen className="w-6 h-6" />
        <span>PlatIA Pedagogique</span>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <User className="w-4 h-4" />
          <span>{user?.nom}</span>
          <span className="bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full text-xs uppercase">
            {user?.role}
          </span>
        </div>
        <button onClick={logout} className="text-gray-500 hover:text-red-600 transition">
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </nav>
  );
}
