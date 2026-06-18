import { useEffect, useState } from 'react';
import Layout from '../components/Layout/Layout';
import Loading from '../components/Common/Loading';
import api from '../services/api';
import { Users, FileText, BrainCircuit, MessageSquare, Trash2 } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats').then(res => { setStats(res.data); setLoading(false); });
  }, []);

  const deleteUser = async (id) => {
    if (!confirm('Supprimer cet utilisateur ?')) return;
    await api.delete(`/admin/users/${id}`);
    const res = await api.get('/admin/stats');
    setStats(res.data);
  };

  if (loading) return <Layout><Loading /></Layout>;

  const cards = [
    { label: 'Utilisateurs', value: stats.total_users, icon: Users, color: 'bg-blue-100 text-blue-700' },
    { label: 'Documents', value: stats.total_documents, icon: FileText, color: 'bg-red-100 text-red-700' },
    { label: 'Resumes', value: stats.total_summaries, icon: BrainCircuit, color: 'bg-purple-100 text-purple-700' },
    { label: 'Interactions Chatbot', value: stats.total_chatbot_interactions, icon: MessageSquare, color: 'bg-green-100 text-green-700' },
  ];

  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-6">Administration</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((c) => (
          <div key={c.label} className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-500 text-sm">{c.label}</span>
              <div className={`p-2 rounded-lg ${c.color}`}><c.icon className="w-5 h-5" /></div>
            </div>
            <div className="text-2xl font-bold text-gray-900">{c.value}</div>
          </div>
        ))}
      </div>

      <h2 className="text-lg font-semibold mb-3">Utilisateurs recents</h2>
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-4 py-3">Nom</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Inscription</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {stats.recent_users.map((u) => (
              <tr key={u.id} className="border-t">
                <td className="px-4 py-3 font-medium">{u.nom}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${u.role === 'admin' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500">{new Date(u.created_at).toLocaleDateString('fr-FR')}</td>
                <td className="px-4 py-3">
                  {u.role !== 'admin' && (
                    <button onClick={() => deleteUser(u.id)} className="text-gray-400 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
