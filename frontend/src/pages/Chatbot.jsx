import { useEffect, useState, useRef } from 'react';
import Layout from '../components/Layout/Layout';
import { getHistory, askQuestion } from '../services/chatbotService';
import { getDocuments } from '../services/documentService';
import { Send, Bot, User as UserIcon, BookOpen } from 'lucide-react';

export default function Chatbot() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [docs, setDocs] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    getHistory().then(res => setMessages(res.data));
    getDocuments().then(res => setDocs(res.data));
  }, []);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;
    setSending(true);
    const temp = { id: 'temp', question: input, reponse: '', created_at: new Date().toISOString() };
    setMessages(prev => [temp, ...prev]);
    try {
      const res = await askQuestion({ question: input, document_id: selectedDoc || undefined });
      setMessages(prev => prev.map(m => m.id === 'temp' ? res.data.history : m));
    } catch (err) {
      setMessages(prev => prev.map(m => m.id === 'temp' ? { ...m, reponse: 'Erreur lors de la generation.' } : m));
    }
    setInput('');
    setSending(false);
  };

  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-4">Assistant IA Pedagogique</h1>
      <div className="bg-white rounded-xl border border-gray-100 flex flex-col h-[calc(100vh-180px)]">
        <div className="p-4 border-b flex items-center gap-3">
          <BookOpen className="w-5 h-5 text-primary-600" />
          <select className="text-sm border rounded-lg px-2 py-1 bg-gray-50"
            value={selectedDoc} onChange={e => setSelectedDoc(e.target.value)}>
            <option value="">Sans contexte documentaire</option>
            {docs.map(d => <option key={d.id} value={d.id}>{d.titre}</option>)}
          </select>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-gray-400 mt-10">
              <Bot className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Posez une question sur vos cours !</p>
            </div>
          )}
          {messages.slice().reverse().map((m) => (
            <div key={m.id} className="space-y-2">
              <div className="flex gap-3 items-start">
                <div className="bg-primary-100 p-2 rounded-full"><UserIcon className="w-4 h-4 text-primary-700" /></div>
                <div className="bg-primary-50 text-gray-900 p-3 rounded-lg rounded-tl-none max-w-[80%]">
                  {m.question}
                </div>
              </div>
              <div className="flex gap-3 items-start">
                <div className="bg-gray-100 p-2 rounded-full"><Bot className="w-4 h-4 text-gray-600" /></div>
                <div className="bg-gray-50 text-gray-800 p-3 rounded-lg rounded-tl-none max-w-[80%] whitespace-pre-wrap">
                  {m.reponse || <span className="animate-pulse">Reflexion en cours...</span>}
                </div>
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
        <form onSubmit={handleSend} className="p-4 border-t flex gap-2">
          <input type="text" className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
            placeholder="Posez votre question..." value={input} onChange={e => setInput(e.target.value)} />
          <button disabled={sending} className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50">
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </Layout>
  );
}
