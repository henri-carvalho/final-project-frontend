import React, { useEffect, useState } from 'react';
import { apiFetch } from '../services/api';
import { useTheme } from '../components/ThemeProviderCustom';
import QuizPerguntasEditor from './QuizPerguntasEditor';
import EditarQuizModal from '../components/EditarQuizModal';

export default function QuizzesProfessor() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [novoQuiz, setNovoQuiz] = useState({
    titulo: '',
    dificuldade: 'facil', 
    perguntas: []
  });
  const [creating, setCreating] = useState(false);
  const [editQuizId, setEditQuizId] = useState(null);
  const [editQuizDados, setEditQuizDados] = useState(null);
  const [verPerguntasId, setVerPerguntasId] = useState(null);
  const { theme } = useTheme();

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setErro('');
      
      // Verificar se está logado
      const token = localStorage.getItem('token');
      const user = localStorage.getItem('user');
      
      if (!token) {
        setErro('Usuário não está logado');
        setLoading(false);
        return;
      }
      
      console.log('Debug QuizzesProfessor:', { 
        hasToken: !!token, 
        tokenLength: token?.length,
        user: user ? JSON.parse(user) : null,
        url: '/meus-quizzes'
      });
      
      try {
        // Usar a nova rota simplificada do backend
        const res = await apiFetch('/meus-quizzes');
        if (!res.ok) {
          const errorText = await res.text();
          throw new Error(`HTTP ${res.status}: ${errorText}`);
        }
        const data = await res.json();
        console.log('Quizzes recebidos:', data);
        setQuizzes(data);
      } catch (err) {
        console.error('Erro detalhado:', err);
        setErro(`Erro ao carregar quizzes: ${err.message}`);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [creating]);

  async function handleCreateQuiz(e) {
    e.preventDefault();
    setCreating(true);
    setErro('');
    try {
      const payload = {
        titulo: novoQuiz.titulo,
        dificuldade: novoQuiz.dificuldade,
        pontuacaoTotal: 0, // Será calculado automaticamente no backend
        perguntas: Array.isArray(novoQuiz.perguntas) ? novoQuiz.perguntas : []
      };
      const res = await apiFetch(`/quiz`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Erro ao criar quiz');
      setNovoQuiz({ titulo: '', dificuldade: 'facil', perguntas: [] });
      setShowModal(false);
    } catch (err) {
      setErro(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function handleExcluirQuiz(quizId) {
    if (!confirm('Tem certeza que deseja excluir este quiz? Esta ação não pode ser desfeita.')) {
      return;
    }

    try {
      const res = await apiFetch(`/quiz/${quizId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Erro ao excluir quiz: ${errorText}`);
      }

      // Recarregar lista de quizzes
      setCreating(!creating);
      
    } catch (err) {
      console.error('Erro ao excluir quiz:', err);
      setErro(err.message);
    }
  }

  return (
    <div style={{
      padding: '20px',
      background: theme.background,
      minHeight: '100vh',
    }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: 1100, margin: '0 auto 32px auto', flexWrap: 'wrap', gap: 16 }}>
        <h1 style={{ color: theme.accent, fontFamily: 'Fira Mono, monospace', fontWeight: 700, fontSize: 28, margin: 0 }}>Meus Quizzes</h1>
        <button
          style={{
            background: theme.buttonBg,
            color: theme.buttonColor,
            border: `2px solid ${theme.accent}`,
            borderRadius: 8,
            fontWeight: 'bold',
            fontSize: 18,
            padding: '10px 24px',
            cursor: 'pointer',
            boxShadow: theme.boxShadow,
            transition: 'background 0.2s',
          }}
          onClick={() => setShowModal(true)}
        >
          + Criar novo quiz
        </button>
      </div>
      {loading ? (
        <div style={{ color: theme.color, textAlign: 'center', marginTop: 40 }}>Carregando...</div>
      ) : (
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 32,
          justifyContent: 'center',
          maxWidth: 1100,
          margin: '0 auto',
        }}>
          {quizzes.length === 0 ? (
            <div style={{ color: theme.color, opacity: 0.7 }}>Nenhum quiz criado ainda.</div>
          ) : quizzes.map(quiz => (
            <div key={quiz.id} style={{
              background: theme.box,
              border: `2px solid ${theme.accent}`,
              borderRadius: 12,
              boxShadow: theme.boxShadow,
              padding: 24,
              minWidth: 260,
              maxWidth: 340,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              position: 'relative',
            }}>
              <div style={{ color: theme.accent, fontWeight: 700, fontSize: 20, marginBottom: 8 }}>{quiz.titulo}</div>
              {quiz.descricao && (
                <div style={{ color: theme.color, opacity: 0.8, marginBottom: 12 }}>{quiz.descricao}</div>
              )}
              
              {/* Informações do quiz */}
              <div style={{ fontSize: 14, color: theme.color, opacity: 0.7, marginBottom: 16, width: '100%' }}>
                <div style={{ marginBottom: 4 }}>
                  <strong>Dificuldade:</strong> {quiz.dificuldade}
                </div>
                <div style={{ marginBottom: 4 }}>
                  <strong>Perguntas:</strong> {quiz.Pergunta?.length || 0}
                </div>
                <div>
                  <strong>Pontuação total:</strong> {quiz.pontuacaoTotal} pts
                </div>
              </div>
              {/* Botões de ação */}
              <div style={{ 
                display: 'flex', 
                gap: 6, 
                alignSelf: 'flex-end',
                marginTop: 'auto',
                width: '100%',
                justifyContent: 'flex-end',
                flexWrap: 'wrap'
              }}>
                <button
                  style={{
                    background: theme.background,
                    color: theme.color,
                    border: `1px solid ${theme.accent}`,
                    borderRadius: 6,
                    fontWeight: 'bold',
                    fontSize: 12,
                    padding: '6px 10px',
                    cursor: 'pointer',
                    transition: 'background 0.2s',
                  }}
                  onClick={() => setVerPerguntasId(quiz.id)}
                  title="Ver e gerenciar perguntas"
                >
                  👁️ Perguntas
                </button>
                <button
                  style={{
                    background: theme.buttonBg,
                    color: theme.buttonColor,
                    border: `2px solid ${theme.accent}`,
                    borderRadius: 6,
                    fontWeight: 'bold',
                    fontSize: 12,
                    padding: '6px 10px',
                    cursor: 'pointer',
                    boxShadow: theme.boxShadow,
                    transition: 'background 0.2s',
                  }}
                  onClick={() => setEditQuizDados(quiz)}
                  title="Editar dados do quiz"
                >
                  ✏️ Editar
                </button>
                <button
                  style={{
                    background: '#ff3860',
                    color: 'white',
                    border: '2px solid #ff3860',
                    borderRadius: 6,
                    fontWeight: 'bold',
                    fontSize: 12,
                    padding: '6px 10px',
                    cursor: 'pointer',
                    transition: 'background 0.2s',
                  }}
                  onClick={() => handleExcluirQuiz(quiz.id)}
                  title="Excluir quiz"
                >
                  🗑️ Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}>
          <div style={{
            background: theme.box,
            border: `2px solid ${theme.accent}`,
            borderRadius: 10,
            padding: 32,
            minWidth: 320,
            boxShadow: theme.boxShadow,
          }}>
            <h2 style={{ color: theme.accent, marginBottom: 18 }}>Criar novo quiz</h2>
            <form onSubmit={handleCreateQuiz}>
              <input
                type="text"
                placeholder="Título do quiz"
                value={novoQuiz.titulo}
                onChange={e => setNovoQuiz({ ...novoQuiz, titulo: e.target.value })}
                required
                style={{
                  width: '100%',
                  marginBottom: 12,
                  padding: 10,
                  background: theme.background,
                  color: theme.color,
                  border: `1px solid ${theme.accent}`,
                  borderRadius: 4,
                  fontSize: 16,
                }}
              />
              <div style={{ marginBottom: 12 }}>
                <label style={{ color: theme.color, fontWeight: 500, marginRight: 8 }}>Dificuldade:</label>
                <select
                  value={novoQuiz.dificuldade}
                  onChange={e => setNovoQuiz({ ...novoQuiz, dificuldade: e.target.value })}
                  style={{ padding: 8, background: theme.background, color: theme.color, border: `1px solid ${theme.accent}`, borderRadius: 4 }}
                >
                  <option value="facil">Fácil</option>
                  <option value="medio">Médio</option>
                  <option value="dificil">Difícil</option>
                </select>
              </div>
              <div style={{ marginBottom: 16, fontSize: 14, opacity: 0.8, color: theme.color }}>
                💡 A pontuação total será calculada automaticamente somando os pontos de cada pergunta
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ background: theme.background, color: theme.color, border: `1px solid ${theme.accent}`, borderRadius: 4, padding: '8px 18px', fontWeight: 'bold', cursor: 'pointer' }}>Cancelar</button>
                <button type="submit" disabled={creating} style={{ background: theme.buttonBg, color: theme.buttonColor, border: `2px solid ${theme.accent}`, borderRadius: 4, padding: '8px 18px', fontWeight: 'bold', cursor: 'pointer' }}>{creating ? 'Criando...' : 'Criar'}</button>
              </div>
            </form>
            {erro && <div style={{ color: '#ff3860', marginTop: 10 }}>{erro}</div>}
          </div>
        </div>
      )}
      {/* Modal para ver/gerenciar perguntas */}
      {verPerguntasId && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}>
          <QuizPerguntasEditor quizId={verPerguntasId} onClose={() => setVerPerguntasId(null)} />
        </div>
      )}

      {/* Modal para editar dados do quiz */}
      {editQuizDados && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}>
          <EditarQuizModal 
            quiz={editQuizDados} 
            onClose={() => setEditQuizDados(null)}
            onSave={() => {
              setEditQuizDados(null);
              setCreating(!creating); // Força reload da lista
            }}
          />
        </div>
      )}
    </div>
  );
}
