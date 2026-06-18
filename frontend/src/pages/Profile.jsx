import { useState } from 'react';
import Layout from '../components/Layout/Layout';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../services/authService';
import { User, Save } from 'lucide-react';

export default function Profile() {
  const { user, login } = useAuth();
  const [form, setForm] = useState({ nom: user?.nom || '', email: user?.email || '', password: '' });
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (!payload.password) delete payload.password;
      const res = await updateProfile(payload);
      login(localStorage.getItem('token'), res.data.user);
      setMessage('Profil mis a jour avec succes.');
    } catch (err) {
      setMessage('Erreur lors de la mise a jour.');
    }
  };

  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-6">Mon Profil</h1>
      <div className="bg-white p-6 rounded-xl border border-gray-100 max-w-xl">
        <div className="flex items-center gap-4 mb-6">
          <div className="bg-primary-100 p-3 rounded-full"><User className="w-6 h-6 text-primary-700" /></div>
          <div>
            <div className="font-semibold text-gray-900">{user?.nom}</div>
            <div className="text-sm text-gray-500">{user?.email} • {user?.role}</div>
          </div>
        </div>
        {message && <div className="bg-green-50 text-green-700 p-3 rounded-lg mb-4 text-sm">{message}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Nom</label>
            <input type="text" className="w-full border rounded-lg px-3 py-2" value={form.nom} onChange={e => setForm({...form, nom: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Email</label>
            <input type="email" className="w-full border rounded-lg px-3 py-2" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Nouveau mot de passe (laisser vide pour ne pas changer)</label>
            <input type="password" className="w-full border rounded-lg px-3 py-2" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
          </div>
          <button type="submit" className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 flex items-center gap-2">
            <Save className="w-4 h-4" /> Enregistrer
          </button>
        </form>
      </div>
    </Layout>
  );
}
