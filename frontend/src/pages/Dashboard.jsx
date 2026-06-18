import { useEffect, useState } from 'react';
import Layout from '../components/Layout/Layout';
import Loading from '../components/Common/Loading';
import api from '../services/api';
import { FileText, BrainCircuit, ClipboardList, Award } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/student').then(res => {
      setStats(res.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <Layout><Loading /></Layout>;

  const cards = [
    { label: 'Documents', value: stats.total_documents, icon: FileText, color: 'bg-blue-100 text-blue-700' },
    { label: 'Resumes', value: stats.total_summaries, icon: BrainCircuit, color: 'bg-purple-100 text-purple-700' },
    { label: 'Quiz realises', value: stats.total_quizzes, icon: ClipboardList, color: 'bg-orange-100 text-orange-700' },
    { label: 'Score moyen', value: `${Math.round(stats.average_score ?? 0)}/20`, icon: Award, color: 'bg-green-100 text-green-700' },
  ];

  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-6">Tableau de bord</h1>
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
      <h2 className="text-lg font-semibold mb-3">Documents recents</h2>
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {stats.recent_documents.length === 0 ? (
          <div className="p-6 text-gray-500 text-center">Aucun document importe.</div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600">
              <tr><th className="px-4 py-3">Titre</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Date</th></tr>
            </thead>
            <tbody>
              {stats.recent_documents.map((d) => (
                <tr key={d.id} className="border-t">
                  <td className="px-4 py-3 font-medium">{d.titre}</td>
                  <td className="px-4 py-3 uppercase">{d.type_fichier}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(d.created_at).toLocaleDateString('fr-FR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
}
