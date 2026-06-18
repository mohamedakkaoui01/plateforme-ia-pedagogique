import { useEffect, useState } from 'react';
import Layout from '../components/Layout/Layout';
import Loading from '../components/Common/Loading';
import { getDocuments, uploadDocument, deleteDocument } from '../services/documentService';
import { Upload, Trash2, FileText, Image as ImageIcon } from 'lucide-react';

export default function Documents() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState(null);
  const [titre, setTitre] = useState('');
  const [uploading, setUploading] = useState(false);

  const fetch = () => {
    setLoading(true);
    getDocuments().then(res => { setDocs(res.data); setLoading(false); });
  };

  useEffect(() => { fetch(); }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !titre) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('titre', titre);
    fd.append('fichier', file);
    try {
      await uploadDocument(fd);
      setTitre(''); setFile(null);
      fetch();
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur upload');
    }
    setUploading(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce document ?')) return;
    await deleteDocument(id);
    fetch();
  };

  if (loading) return <Layout><Loading /></Layout>;

  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-6">Mes Documents</h1>
      <div className="bg-white p-5 rounded-xl border border-gray-100 mb-6">
        <h2 className="font-semibold mb-3">Importer un document</h2>
        <form onSubmit={handleUpload} className="flex flex-col md:flex-row gap-3 items-end">
          <div className="flex-1 w-full">
            <label className="block text-sm text-gray-600 mb-1">Titre du cours</label>
            <input type="text" required className="w-full px-3 py-2 border rounded-lg"
              value={titre} onChange={e => setTitre(e.target.value)} />
          </div>
          <div className="flex-1 w-full">
            <label className="block text-sm text-gray-600 mb-1">Fichier (PDF, PNG, JPG)</label>
            <input type="file" accept=".pdf,.png,.jpg,.jpeg" required className="w-full text-sm"
              onChange={e => setFile(e.target.files[0])} />
          </div>
          <button disabled={uploading} className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 flex items-center gap-2">
            <Upload className="w-4 h-4" /> {uploading ? 'Import...' : 'Importer'}
          </button>
        </form>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {docs.map((d) => (
          <div key={d.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col">
            <div className="flex items-start justify-between mb-3">
              <div className={`p-2 rounded-lg ${d.type_fichier === 'pdf' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                {d.type_fichier === 'pdf' ? <FileText className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
              </div>
              <button onClick={() => handleDelete(d.id)} className="text-gray-400 hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1 truncate">{d.titre}</h3>
            <p className="text-xs text-gray-500 mb-3">{new Date(d.created_at).toLocaleDateString('fr-FR')}</p>
            {d.texte_extrait && (
              <p className="text-xs text-gray-600 line-clamp-3 bg-gray-50 p-2 rounded">{d.texte_extrait}</p>
            )}
          </div>
        ))}
      </div>
    </Layout>
  );
}
