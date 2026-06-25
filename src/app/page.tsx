"use client";
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function Chat() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAnswer('');
    
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question })
      });
      const data = await res.json();
      if (data.answer) {
        setAnswer(data.answer);
      } else {
        setAnswer(data.error || 'Error desconocido.');
      }
    } catch (error) {
      setAnswer('Error al conectar con el servidor.');
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8 flex flex-col items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-2xl">
        <h1 className="text-2xl font-bold mb-4">Chat de Negocio</h1>
        <form onSubmit={handleSubmit} className="mb-6">
          <input 
            type="text" 
            value={question} 
            onChange={(e) => setQuestion(e.target.value)} 
            placeholder="Haz una pregunta sobre propiedades, recursos o documentos..." 
            className="w-full border border-gray-300 p-3 rounded mb-4 text-gray-800"
            disabled={loading}
          />
          <button 
            type="submit" 
            className="w-full bg-blue-600 text-white p-3 rounded font-semibold disabled:bg-blue-400"
            disabled={loading || !question.trim()}
          >
            {loading ? 'Consultando...' : 'Preguntar'}
          </button>
        </form>
        {answer && (
          <div className="bg-gray-50 p-4 border border-gray-200 rounded">
            <h2 className="font-semibold mb-2 text-gray-800">Respuesta:</h2>
            <div className="prose prose-sm max-w-none text-gray-700">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{answer}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
