import { useEffect, useState } from 'react';
import Layout from '../components/Layout/Layout';
import Loading from '../components/Common/Loading';
import { getSummaries, generateSummary, deleteSummary } from '../services/summaryService';
import { getDocuments } from '../services/documentService';
import { Plus, Trash2, BrainCircuit, FileText } from 'lucide-react';

export default function Summaries() {
  const [summaries, setSummaries] = useState([]);
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState('');
  const [format, setFormat] = useState('court');
  const [generating, setGenerating] = useState(false);

  const fetch = () => {
    setLoading(true);
    getSummaries().then(res => { setSummaries(res.data); setLoading(false); });
  };

  useEffect(() => { fetch(); getDocuments().then(res => setDocs(res.data)); }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!selectedDoc) return;
    setGenerating(true);
    try {
      await generateSummary({ document_id: selectedDoc, format });
      setShowModal(false); fetch();
    } catch (err) { alert('Erreur'); }
    setGenerating(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ?')) return;
    await deleteSummary(id); fetch();
  };

  if (loading) return <Layout><Loading /></Layout>;

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Mes Resumes</h1>
        <button onClick={() => setShowModal(true)} className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Generer
        </button>
      </div>
      <div className="space-y-4">
        {summaries.map((s) => (
          <div key={s.id} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="bg-purple-100 text-purple-700 p-2 rounded-lg"><BrainCircuit className="w-5 h-5" /></div>
                <div>
                  <h3 className="font-semibold text-gray-900">Resume {s.format}</h3>
                  <p className="text-xs text-gray-500">{s.document?.titre} • {new Date(s.created_at).toLocaleDateString('fr-FR')}</p>
                </div>
              </div>
              <button onClick={() => handleDelete(s.id)} className="text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
            </div>
            <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg mb-3 whitespace-pre-wrap">{s.contenu}</div>
            {s.points_cles && (
              <div className="flex flex-wrap gap-2">
                {s.points_cles.map((p, i) => (
                  <span key={i} className="text-xs bg-primary-50 text-primary-700 px-2 py-1 rounded-full">{p}</span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md">
            <h2 className="text-lg font-bold mb-4">Generer un resume</h2>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Document</label>
                <select required className="w-full border rounded-lg px-3 py-2" value={selectedDoc} onChange={e => setSelectedDoc(e.target.value)}>
                  <option value="">Choisir...</option>
                  {docs.map(d => <option key={d.id} value={d.id}>{d.titre}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Format</label>
                <select className="w-full border rounded-lg px-3 py-2" value={format} onChange={e => setFormat(e.target.value)}>
                  <option value="court">Court</option>
                  <option value="detaille">Detaille</option>
                </select>
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg">Annuler</button>
                <button disabled={generating} className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50">
                  {generating ? 'Generation...' : 'Generer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
