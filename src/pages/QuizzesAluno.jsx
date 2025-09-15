import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useTheme } from '../components/ThemeProviderCustom';

export default function QuizzesAluno() {
  const [quizzesPublicos, setQuizzesPublicos] = useState([]);
  const [quizzesAtribuidos, setQuizzesAtribuidos] = useState([]);
  const [quizzesSalvos, setQuizzesSalvos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const { theme } = useTheme();
  const navigate = useNavigate();

  const handleIniciarQuiz = (quizId) => {
    navigate(`/quiz/${quizId}`);
  };

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setErro('');
      try {
        const pubRes = await apiFetch('/quizzes');
        const quizzesPub = await pubRes.json();
        setQuizzesPublicos(quizzesPub);
        
        // Usar as novas rotas simplificadas do backend
        const atribRes = await apiFetch('/quizzes-respondidos');
        setQuizzesAtribuidos(await atribRes.json());
        const salvosRes = await apiFetch('/quizzes-salvos');
        setQuizzesSalvos(await salvosRes.json());
      } catch (err) {
        setErro('Erro ao carregar quizzes');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <div
      className="quizzes-aluno-3col"
      style={{
        display: 'flex',
        gap: 24,
        justifyContent: 'center',
        alignItems: 'flex-start',
        padding: '20px',
        background: theme.background,
        minHeight: '100vh',
        flexWrap: 'wrap',
      }}
    >
      {[{
        title: 'Quizzes Públicos',
        data: quizzesPublicos,
        loading,
      }, {
        title: 'Quizzes Atribuídos',
        data: quizzesAtribuidos,
        loading,
      }, {
        title: 'Quizzes Salvos',
        data: quizzesSalvos,
        loading,
      }].map((col, idx) => (
        <div
          key={col.title}
          style={{
            flex: 1,
            background: theme.box,
            border: `2px solid ${theme.accent}`,
            borderRadius: 12,
            boxShadow: theme.boxShadow,
            padding: 24,
            minWidth: 280,
            maxWidth: 360,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <h2 style={{
            color: theme.accent,
            fontFamily: 'Fira Mono, monospace',
            fontWeight: 700,
            fontSize: 22,
            marginBottom: 18,
            letterSpacing: 1.5,
            textShadow: `0 2px 12px ${theme.accent}33`,
          }}>{col.title}</h2>
          {col.loading ? (
            <div style={{ color: theme.color, marginTop: 24 }}>Carregando...</div>
          ) : (
            <div style={{ width: '100%' }}>
              {col.data.length === 0 ? (
                <div style={{ color: theme.color, opacity: 0.7, textAlign: 'center' }}>Nenhum quiz</div>
              ) : (
                <ul style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                }}>
                  {col.data.map(q => (
                    <li 
                      key={q.id} 
                      onClick={() => handleIniciarQuiz(q.id)}
                      style={{
                        background: theme.background,
                        border: `1.5px solid ${theme.accent}`,
                        borderRadius: 8,
                        padding: '16px 12px',
                        color: theme.color,
                        fontFamily: 'Fira Mono, monospace',
                        fontWeight: 500,
                        fontSize: 16,
                        boxShadow: '0 2px 12px #0002',
                        transition: 'all 0.2s',
                        cursor: 'pointer',
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.transform = 'translateY(-2px)';
                        e.target.style.boxShadow = `0 4px 20px ${theme.accent}33`;
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = '0 2px 12px #0002';
                      }}
                    >
                      <div style={{ fontWeight: 'bold', marginBottom: 4 }}>
                        {q.titulo}
                      </div>
                      {q.descricao && (
                        <div style={{ fontSize: 14, opacity: 0.7 }}>
                          {q.descricao}
                        </div>
                      )}
                      <div style={{ fontSize: 12, opacity: 0.6, marginTop: 8 }}>
                        Dificuldade: {q.dificuldade} • {q.Perguntas?.length || 0} perguntas
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      ))}
      {erro && <div style={{ color: '#ff3860', position: 'absolute', bottom: 24 }}>{erro}</div>}
    </div>
  );
}
