import { useEffect, useState } from 'react';
import Layout from '../components/Layout/Layout';
import Loading from '../components/Common/Loading';
import { getSheets, generateSheet, deleteSheet } from '../services/revisionService';
import { getDocuments } from '../services/documentService';
import { Plus, Trash2, BookMarked } from 'lucide-react';

export default function RevisionSheets() {
  const [sheets, setSheets] = useState([]);
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState('');
  const [generating, setGenerating] = useState(false);

  const fetch = () => {
    setLoading(true);
    getSheets().then(res => { setSheets(res.data); setLoading(false); });
  };

  useEffect(() => { fetch(); getDocuments().then(res => setDocs(res.data)); }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!selectedDoc) return;
    setGenerating(true);
    try {
      await generateSheet({ document_id: selectedDoc });
      setShowModal(false); fetch();
    } catch (err) { alert('Erreur'); }
    setGenerating(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ?')) return;
    await deleteSheet(id); fetch();
  };

  if (loading) return <Layout><Loading /></Layout>;

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Fiches de Revision</h1>
        <button onClick={() => setShowModal(true)} className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Generer
        </button>
      </div>
      <div className="space-y-4">
        {sheets.map((s) => (
          <div key={s.id} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="bg-teal-100 text-teal-700 p-2 rounded-lg"><BookMarked className="w-5 h-5" /></div>
                <div>
                  <h3 className="font-semibold text-gray-900">{s.titre}</h3>
                  <p className="text-xs text-gray-500">{s.document?.titre} • {new Date(s.created_at).toLocaleDateString('fr-FR')}</p>
                </div>
              </div>
              <button onClick={() => handleDelete(s.id)} className="text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
            </div>
            <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg mb-3 whitespace-pre-wrap">{s.contenu}</div>
            {s.definitions && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {s.definitions.map((d, i) => (
                  <div key={i} className="text-xs bg-yellow-50 text-yellow-800 p-2 rounded-lg border border-yellow-100">
                    <span className="font-semibold">{d.terme}</span> : {d.definition}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md">
            <h2 className="text-lg font-bold mb-4">Generer une fiche</h2>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Document source</label>
                <select required className="w-full border rounded-lg px-3 py-2" value={selectedDoc} onChange={e => setSelectedDoc(e.target.value)}>
                  <option value="">Choisir...</option>
                  {docs.map(d => <option key={d.id} value={d.id}>{d.titre}</option>)}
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
