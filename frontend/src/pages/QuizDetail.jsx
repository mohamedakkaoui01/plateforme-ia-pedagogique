import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import Loading from '../components/Common/Loading';
import { getQuiz, submitQuiz } from '../services/quizService';
import { CheckCircle, XCircle } from 'lucide-react';

export default function QuizDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getQuiz(id).then(res => {
      setQuiz(res.data);
      if (res.data.termine) {
        // Si deja termine, on simule un resultat pour l'affichage
        setResult({ score: res.data.score, total: res.data.total_questions });
      }
      setLoading(false);
    });
  }, [id]);

  const handleSubmit = async () => {
    const payload = Object.entries(answers).map(([question_id, reponse]) => ({ question_id: Number(question_id), reponse }));
    if (payload.length < quiz.questions.length) {
      alert('Repondez a toutes les questions');
      return;
    }
    const res = await submitQuiz(id, { reponses: payload });
    setResult(res.data);
  };

  if (loading) return <Layout><Loading /></Layout>;

  return (
    <Layout>
      <button onClick={() => navigate('/quizzes')} className="text-sm text-gray-500 hover:text-gray-900 mb-4">← Retour aux quiz</button>
      <h1 className="text-2xl font-bold mb-2">{quiz.titre}</h1>
      <p className="text-gray-500 mb-6">{quiz.total_questions} questions</p>

      {result && (
        <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${result.score / result.total >= 0.5 ? 'bg-green-50 text-green-800' : 'bg-orange-50 text-orange-800'}`}>
          {result.score / result.total >= 0.5 ? <CheckCircle className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
          <div className="font-semibold">Score : {result.score} / {result.total}</div>
        </div>
      )}

      <div className="space-y-6">
        {quiz.questions.map((q, idx) => (
          <div key={q.id} className="bg-white p-5 rounded-xl border border-gray-100">
            <div className="font-medium text-gray-900 mb-3">{idx + 1}. {q.question}</div>
            {q.type === 'qcm' ? (
              <div className="space-y-2">
                {q.options?.map((opt, i) => (
                  <label key={i} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition ${
                    answers[q.id] === opt ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:bg-gray-50'
                  }`}>
                    <input type="radio" name={`q-${q.id}`} value={opt}
                      disabled={!!result}
                      checked={answers[q.id] === opt}
                      onChange={() => setAnswers({...answers, [q.id]: opt})}
                      className="text-primary-600" />
                    <span className="text-sm">{opt}</span>
                  </label>
                ))}
              </div>
            ) : (
              <textarea className="w-full border rounded-lg p-3 text-sm" rows={3} placeholder="Votre reponse..."
                disabled={!!result}
                value={answers[q.id] || ''} onChange={e => setAnswers({...answers, [q.id]: e.target.value})} />
            )}
            {result && q.explication && (
              <div className="mt-3 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                <span className="font-medium">Explication :</span> {q.explication}
              </div>
            )}
          </div>
        ))}
      </div>

      {!result && (
        <button onClick={handleSubmit} className="mt-6 w-full bg-primary-600 text-white py-3 rounded-xl font-semibold hover:bg-primary-700">
          Soumettre mes reponses
        </button>
      )}
    </Layout>
  );
}
