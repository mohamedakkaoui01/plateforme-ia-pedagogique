import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import Loading from '../components/Common/Loading';
import { getQuizzes, generateQuiz, deleteQuiz } from '../services/quizService';
import { getDocuments } from '../services/documentService';
import { Plus, Trash2, CheckCircle, ClipboardList } from 'lucide-react';

export default function Quizzes() {
  const [quizzes, setQuizzes] = useState([]);
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState('');
  const [nbQuestions, setNbQuestions] = useState(5);
  const [generating, setGenerating] = useState(false);
  const navigate = useNavigate();

  const fetch = () => {
    setLoading(true);
    getQuizzes().then(res => { setQuizzes(res.data); setLoading(false); });
  };

  useEffect(() => {
    fetch();
    getDocuments().then(res => setDocs(res.data));
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!selectedDoc) return;
    setGenerating(true);
    try {
      await generateQuiz({ document_id: selectedDoc, nb_questions: nbQuestions });
      setShowModal(false);
      fetch();
    } catch (err) {
      alert('Erreur generation quiz');
    }
    setGenerating(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce quiz ?')) return;
    await deleteQuiz(id);
    fetch();
  };

  if (loading) return <Layout><Loading /></Layout>;

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Mes Quiz</h1>
        <button onClick={() => setShowModal(true)} className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Nouveau quiz
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {quizzes.map((q) => (
          <div key={q.id} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-start justify-between mb-3">
              <div className="bg-orange-100 text-orange-700 p-2 rounded-lg"><ClipboardList className="w-5 h-5" /></div>
              {q.termine && <div className="bg-green-100 text-green-700 p-1 rounded"><CheckCircle className="w-4 h-4" /></div>}
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">{q.titre}</h3>
            <p className="text-sm text-gray-500 mb-3">{q.total_questions} questions • Score : {q.score}/{q.total_questions}</p>
            <div className="flex gap-2">
              <button onClick={() => navigate(`/quizzes/${q.id}`)} className="flex-1 bg-primary-50 text-primary-700 py-2 rounded-lg text-sm font-medium hover:bg-primary-100">
                {q.termine ? 'Revoir' : 'Commencer'}
              </button>
              <button onClick={() => handleDelete(q.id)} className="p-2 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md">
            <h2 className="text-lg font-bold mb-4">Generer un quiz</h2>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Document source</label>
                <select required className="w-full border rounded-lg px-3 py-2"
                  value={selectedDoc} onChange={e => setSelectedDoc(e.target.value)}>
                  <option value="">Choisir...</option>
                  {docs.map(d => <option key={d.id} value={d.id}>{d.titre}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Nombre de questions</label>
                <input type="number" min={1} max={20} className="w-full border rounded-lg px-3 py-2"
                  value={nbQuestions} onChange={e => setNbQuestions(Number(e.target.value))} />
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
