import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { useTheme } from '../components/ThemeProviderCustom';

export default function QuizEmAndamento() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { theme } = useTheme();
  
  const [quiz, setQuiz] = useState(null);
  const [perguntaAtual, setPerguntaAtual] = useState(null);
  const [respostaSelecionada, setRespostaSelecionada] = useState('');
  const [progresso, setProgresso] = useState(null);
  const [loading, setLoading] = useState(true);
  const [respondendo, setRespondendo] = useState(false);
  const [erro, setErro] = useState('');
  const [tempo, setTempo] = useState(30);
  const [timerAtivo, setTimerAtivo] = useState(false);

  // Timer para pergunta
  useEffect(() => {
    let interval;
    if (timerAtivo && tempo > 0) {
      interval = setInterval(() => {
        setTempo(prev => {
          if (prev <= 1) {
            // Tempo esgotado, responder automaticamente com resposta vazia
            handleResponder('');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerAtivo, tempo]);

  // Iniciar quiz
  useEffect(() => {
    async function iniciarQuiz() {
      setLoading(true);
      setErro('');
      try {
        const res = await apiFetch('/iniciar-quiz', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quizId: parseInt(quizId) })
        });

        if (!res.ok) {
          throw new Error('Erro ao iniciar quiz');
        }

        const data = await res.json();
        
        if (data.message === 'Quiz já finalizado') {
          // Quiz já foi finalizado, redirecionar para resultado
          navigate(`/quiz/${quizId}/resultado`);
          return;
        }

        if (data.pergunta) {
          setPerguntaAtual(data.pergunta);
          setTempo(data.pergunta.tempo || 30);
          setTimerAtivo(true);
        }
        
        // Buscar informações do quiz
        const quizRes = await apiFetch(`/quiz/${quizId}`);
        if (quizRes.ok) {
          const quizData = await quizRes.json();
          setQuiz(quizData);
        }

      } catch (err) {
        setErro(err.message);
      } finally {
        setLoading(false);
      }
    }

    iniciarQuiz();
  }, [quizId, navigate]);

  const handleResponder = async (resposta) => {
    if (respondendo) return;
    
    setRespondendo(true);
    setTimerAtivo(false);
    setErro('');

    try {
      const res = await apiFetch('/responder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quizId: parseInt(quizId),
          perguntaId: perguntaAtual.id,
          letraResposta: resposta
        })
      });

      if (!res.ok) {
        throw new Error('Erro ao responder pergunta');
      }

      const data = await res.json();
      
      if (data.message === 'Quiz finalizado') {
        // Quiz finalizado, redirecionar para resultado
        navigate(`/quiz/${quizId}/resultado`, { 
          state: { resultado: data.resultado }
        });
      } else if (data.proximaPergunta) {
        // Próxima pergunta
        setPerguntaAtual(data.proximaPergunta);
        setProgresso(data.resultado);
        setRespostaSelecionada('');
        setTempo(data.proximaPergunta.tempo || 30);
        setTimerAtivo(true);
      }

    } catch (err) {
      setErro(err.message);
    } finally {
      setRespondendo(false);
    }
  };

  const formatarTempo = (segundos) => {
    const mins = Math.floor(segundos / 60);
    const secs = segundos % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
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
          Iniciando quiz...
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

  if (!perguntaAtual) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: theme.background,
        color: theme.color
      }}>
        Carregando pergunta...
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: theme.background,
      color: theme.color,
      fontFamily: 'Fira Mono, monospace',
      padding: '20px'
    }}>
      {/* Header com informações do quiz */}
      <div style={{
        maxWidth: 800,
        margin: '0 auto 20px auto',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: theme.box,
        border: `2px solid ${theme.accent}`,
        borderRadius: 12,
        padding: 16,
        boxShadow: theme.boxShadow,
        flexWrap: 'wrap',
        gap: 12
      }}>
        <div>
          <h1 style={{ 
            color: theme.accent, 
            fontSize: 20, 
            margin: 0,
            textShadow: `0 2px 12px ${theme.accent}33`
          }}>
            {quiz?.titulo || 'Quiz'}
          </h1>
          {progresso && (
            <div style={{ fontSize: 14, opacity: 0.8, marginTop: 4 }}>
              Pontuação: {progresso.pontuacao || 0} pts
            </div>
          )}
        </div>
        
        <div style={{ textAlign: 'right' }}>
          <div style={{
            fontSize: 24,
            fontWeight: 'bold',
            color: tempo <= 10 ? '#ff3860' : theme.accent,
            textShadow: tempo <= 10 ? '0 0 10px #ff3860' : 'none'
          }}>
            {formatarTempo(tempo)}
          </div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>
            tempo restante
          </div>
        </div>
      </div>

      {/* Pergunta */}
      <div style={{
        maxWidth: 800,
        margin: '0 auto',
        background: theme.box,
        border: `2px solid ${theme.accent}`,
        borderRadius: 12,
        padding: 32,
        boxShadow: theme.boxShadow
      }}>
        <h2 style={{
          color: theme.accent,
          fontSize: 24,
          marginBottom: 32,
          lineHeight: 1.4,
          textAlign: 'center'
        }}>
          {perguntaAtual.enunciado}
        </h2>

        {/* Alternativas */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 16
        }}>
          {perguntaAtual.respostas && perguntaAtual.respostas.map((resposta, index) => {
            const letra = String.fromCharCode(65 + index); // A, B, C, D...
            const selecionada = respostaSelecionada === letra;
            
            return (
              <button
                key={index}
                onClick={() => setRespostaSelecionada(letra)}
                disabled={respondendo}
                style={{
                  background: selecionada ? theme.accent : theme.background,
                  color: selecionada ? theme.buttonColor : theme.color,
                  border: `2px solid ${theme.accent}`,
                  borderRadius: 8,
                  padding: '16px 20px',
                  fontSize: 16,
                  fontFamily: 'Fira Mono, monospace',
                  fontWeight: selecionada ? 'bold' : 'normal',
                  cursor: respondendo ? 'not-allowed' : 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.2s',
                  opacity: respondendo ? 0.6 : 1,
                  boxShadow: selecionada ? `0 0 20px ${theme.accent}44` : 'none',
                  transform: selecionada ? 'scale(1.02)' : 'scale(1)'
                }}
              >
                <span style={{
                  fontWeight: 'bold',
                  marginRight: 12,
                  color: selecionada ? theme.buttonColor : theme.accent
                }}>
                  {letra})
                </span>
                {resposta.texto}
              </button>
            );
          })}
        </div>

        {/* Botão de confirmar */}
        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <button
            onClick={() => handleResponder(respostaSelecionada)}
            disabled={!respostaSelecionada || respondendo}
            style={{
              background: (!respostaSelecionada || respondendo) ? '#666' : theme.buttonBg,
              color: theme.buttonColor,
              border: `2px solid ${(!respostaSelecionada || respondendo) ? '#666' : theme.accent}`,
              borderRadius: 8,
              padding: '12px 32px',
              fontSize: 18,
              fontFamily: 'Fira Mono, monospace',
              fontWeight: 'bold',
              cursor: (!respostaSelecionada || respondendo) ? 'not-allowed' : 'pointer',
              boxShadow: (!respostaSelecionada || respondendo) ? 'none' : theme.boxShadow,
              opacity: (!respostaSelecionada || respondendo) ? 0.5 : 1
            }}
          >
            {respondendo ? 'Respondendo...' : 'Confirmar Resposta'}
          </button>
        </div>

        {erro && (
          <div style={{
            color: '#ff3860',
            textAlign: 'center',
            marginTop: 16,
            fontSize: 14
          }}>
            {erro}
          </div>
        )}
      </div>
    </div>
  );
}
