import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { register } from '../services/authService';
import { BookOpen } from 'lucide-react';

export default function Register() {
  const [form, setForm] = useState({ nom: '', email: '', password: '', password_confirmation: '' });
  const [error, setError] = useState('');
  const { login: authLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await register(form);
      authLogin(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'inscription');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-primary-50">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
        <div className="flex justify-center mb-6 text-primary-600">
          <BookOpen className="w-12 h-12" />
        </div>
        <h1 className="text-2xl font-bold text-center mb-2">Inscription</h1>
        <p className="text-gray-500 text-center mb-6">Creez votre compte etudiant</p>
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
            <input type="text" required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              value={form.nom} onChange={e => setForm({...form, nom: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
            <input type="password" required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirmer le mot de passe</label>
            <input type="password" required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
              value={form.password_confirmation} onChange={e => setForm({...form, password_confirmation: e.target.value})} />
          </div>
          <button type="submit" className="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 transition font-medium">
            S'inscrire
          </button>
        </form>
        <p className="text-center mt-4 text-sm text-gray-600">
          Deja un compte ? <Link to="/login" className="text-primary-600 hover:underline">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}
