import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useTheme } from '../components/ThemeProviderCustom';

export default function ResultadoQuiz() {
  const { quizId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { theme } = useTheme();
  
  const [quiz, setQuiz] = useState(null);
  const [resultado, setResultado] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    async function carregarDados() {
      setLoading(true);
      setErro('');
      
      try {
        // Tentar usar resultado passado via state
        if (location.state?.resultado) {
          setResultado(location.state.resultado);
        }

        // Buscar informações do quiz
        const quizRes = await apiFetch(`/quiz/${quizId}`);
        if (quizRes.ok) {
          const quizData = await quizRes.json();
          setQuiz(quizData);
        }

        // Se não temos resultado via state, buscar do histórico
        if (!location.state?.resultado) {
          const historicoRes = await apiFetch('/quizzes-respondidos');
          if (historicoRes.ok) {
            const historico = await historicoRes.json();
            const resultadoQuiz = historico.find(h => h.quizId === parseInt(quizId));
            if (resultadoQuiz) {
              setResultado(resultadoQuiz);
            } else {
              setErro('Resultado do quiz não encontrado');
            }
          }
        }

      } catch (err) {
        setErro('Erro ao carregar resultado do quiz');
      } finally {
        setLoading(false);
      }
    }

    carregarDados();
  }, [quizId, location.state]);

  const calcularEstatisticas = () => {
    if (!resultado || !resultado.respondidas || !quiz?.Perguntas) {
      return { acertos: 0, total: 0, percentual: 0 };
    }

    const total = resultado.respondidas.length;
    const acertos = resultado.respondidas.filter(r => r.correta).length;
    const percentual = total > 0 ? Math.round((acertos / total) * 100) : 0;

    return { acertos, total, percentual };
  };

  const obterMensagemDesempenho = (percentual) => {
    if (percentual >= 90) return { texto: 'EXCELENTE! 🏆', cor: '#22cc11' };
    if (percentual >= 70) return { texto: 'MUITO BOM! 🎉', cor: '#22cc11' };
    if (percentual >= 50) return { texto: 'BOM! 👍', cor: '#ffa500' };
    if (percentual >= 30) return { texto: 'PODE MELHORAR 📚', cor: '#ff6b35' };
    return { texto: 'PRECISA ESTUDAR MAIS 📖', cor: '#ff3860' };
  };

  const obterCorNota = (percentual) => {
    if (percentual >= 70) return theme.accent;
    if (percentual >= 50) return '#ffa500';
    return '#ff3860';
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: theme.background,
        color: theme.color,
        fontFamily: 'Fira Mono, monospace'
      }}>
        <div style={{
          background: theme.box,
          border: `2px solid ${theme.accent}`,
          borderRadius: 12,
          padding: 32,
          boxShadow: theme.boxShadow
        }}>
          Carregando resultado...
        </div>
      </div>
    );
  }

  if (erro) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: theme.background,
        color: theme.color,
        fontFamily: 'Fira Mono, monospace'
      }}>
        <div style={{
          background: theme.box,
          border: `2px solid #ff3860`,
          borderRadius: 12,
          padding: 32,
          boxShadow: theme.boxShadow,
          textAlign: 'center'
        }}>
          <h2 style={{ color: '#ff3860', marginBottom: 16 }}>Erro</h2>
          <p style={{ marginBottom: 24 }}>{erro}</p>
          <button
            onClick={() => navigate('/quizzes')}
            style={{
              background: theme.buttonBg,
              color: theme.buttonColor,
              border: `2px solid ${theme.accent}`,
              borderRadius: 6,
              padding: '8px 16px',
              cursor: 'pointer',
              fontFamily: 'Fira Mono, monospace',
              fontWeight: 'bold'
            }}
          >
            Voltar aos Quizzes
          </button>
        </div>
      </div>
    );
  }

  const stats = calcularEstatisticas();
  const desempenho = obterMensagemDesempenho(stats.percentual);
  const corNota = obterCorNota(stats.percentual);

  return (
    <div style={{
      minHeight: '100vh',
      background: theme.background,
      color: theme.color,
      fontFamily: 'Fira Mono, monospace',
      padding: '20px'
    }}>
      {/* Header com título */}
      <div style={{
        maxWidth: 800,
        margin: '0 auto 32px auto',
        textAlign: 'center'
      }}>
        <h1 style={{
          color: theme.accent,
          fontSize: 32,
          marginBottom: 8,
          textShadow: `0 2px 20px ${theme.accent}44`
        }}>
          RESULTADO DO QUIZ
        </h1>
        <h2 style={{
          color: theme.color,
          fontSize: 20,
          opacity: 0.8,
          fontWeight: 'normal'
        }}>
          {quiz?.titulo || 'Quiz'}
        </h2>
      </div>

      {/* Card principal com resultado */}
      <div style={{
        maxWidth: 800,
        margin: '0 auto 32px auto',
        background: theme.box,
        border: `2px solid ${theme.accent}`,
        borderRadius: 16,
        padding: 40,
        boxShadow: theme.boxShadow,
        textAlign: 'center'
      }}>
        {/* Pontuação principal */}
        <div style={{
          fontSize: 72,
          fontWeight: 'bold',
          color: corNota,
          marginBottom: 16,
          textShadow: `0 0 30px ${corNota}44`
        }}>
          {stats.percentual}%
        </div>

        {/* Mensagem de desempenho */}
        <div style={{
          fontSize: 24,
          fontWeight: 'bold',
          color: desempenho.cor,
          marginBottom: 32,
          textShadow: `0 0 20px ${desempenho.cor}44`
        }}>
          {desempenho.texto}
        </div>

        {/* Estatísticas */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: 24,
          marginBottom: 32
        }}>
          <div style={{
            background: theme.background,
            border: `1px solid ${theme.accent}`,
            borderRadius: 8,
            padding: 16
          }}>
            <div style={{ fontSize: 28, fontWeight: 'bold', color: theme.accent }}>
              {stats.acertos}
            </div>
            <div style={{ fontSize: 14, opacity: 0.8 }}>Acertos</div>
          </div>
          
          <div style={{
            background: theme.background,
            border: `1px solid ${theme.accent}`,
            borderRadius: 8,
            padding: 16
          }}>
            <div style={{ fontSize: 28, fontWeight: 'bold', color: theme.accent }}>
              {stats.total}
            </div>
            <div style={{ fontSize: 14, opacity: 0.8 }}>Total</div>
          </div>
          
          <div style={{
            background: theme.background,
            border: `1px solid ${theme.accent}`,
            borderRadius: 8,
            padding: 16
          }}>
            <div style={{ fontSize: 28, fontWeight: 'bold', color: theme.accent }}>
              {resultado?.pontuacao || 0}
            </div>
            <div style={{ fontSize: 14, opacity: 0.8 }}>Pontos</div>
          </div>
        </div>

        {/* Barra de progresso */}
        <div style={{
          background: theme.background,
          borderRadius: 20,
          height: 12,
          overflow: 'hidden',
          marginBottom: 32
        }}>
          <div style={{
            background: `linear-gradient(90deg, ${corNota}, ${corNota}aa)`,
            height: '100%',
            width: `${stats.percentual}%`,
            transition: 'width 1s ease-out',
            boxShadow: `0 0 10px ${corNota}66`
          }} />
        </div>
      </div>

      {/* Detalhes das respostas */}
      {resultado?.respondidas && resultado.respondidas.length > 0 && (
        <div style={{
          maxWidth: 800,
          margin: '0 auto 32px auto',
          background: theme.box,
          border: `2px solid ${theme.accent}`,
          borderRadius: 12,
          padding: 24,
          boxShadow: theme.boxShadow
        }}>
          <h3 style={{
            color: theme.accent,
            fontSize: 20,
            marginBottom: 20,
            textAlign: 'center'
          }}>
            Detalhes das Respostas
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {resultado.respondidas.map((resposta, index) => {
              const pergunta = quiz?.Perguntas?.find(p => p.id === resposta.perguntaId);
              
              return (
                <div key={index} style={{
                  background: theme.background,
                  border: `1px solid ${resposta.correta ? theme.accent : '#ff3860'}`,
                  borderRadius: 8,
                  padding: 16,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16
                }}>
                  <div style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: resposta.correta ? theme.accent : '#ff3860',
                    color: theme.buttonColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    flexShrink: 0
                  }}>
                    {resposta.correta ? '✓' : '✗'}
                  </div>
                  
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 'bold', marginBottom: 4 }}>
                      Pergunta {index + 1}
                    </div>
                    <div style={{ fontSize: 14, opacity: 0.8 }}>
                      {pergunta?.enunciado || 'Pergunta não encontrada'}
                    </div>
                    <div style={{ fontSize: 12, marginTop: 4 }}>
                      Sua resposta: <strong>{resposta.resposta || 'Não respondida'}</strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

        {/* Botões de ação */}
      <div style={{
        maxWidth: 800,
        margin: '0 auto',
        display: 'flex',
        justifyContent: 'center',
        gap: 16,
        flexWrap: 'wrap',
        padding: '0 20px'
      }}>
        <button
          onClick={() => navigate('/quizzes')}
          style={{
            background: theme.buttonBg,
            color: theme.buttonColor,
            border: `2px solid ${theme.accent}`,
            borderRadius: 8,
            padding: '12px 24px',
            fontSize: 16,
            fontFamily: 'Fira Mono, monospace',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: theme.boxShadow
          }}
        >
          Fazer Outros Quizzes
        </button>
        
        <button
          onClick={() => navigate(`/quiz/${quizId}`)}
          style={{
            background: theme.background,
            color: theme.color,
            border: `2px solid ${theme.accent}`,
            borderRadius: 8,
            padding: '12px 24px',
            fontSize: 16,
            fontFamily: 'Fira Mono, monospace',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          Tentar Novamente
        </button>
      </div>
    </div>
  );
}
