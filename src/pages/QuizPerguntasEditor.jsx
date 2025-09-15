import React, { useEffect, useState } from 'react';
import { apiFetch } from '../services/api';
import { useTheme } from '../components/ThemeProviderCustom';

export default function QuizPerguntasEditor({ quizId, onClose }) {
  const [perguntas, setPerguntas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const dificuldadePontuacao = {
    facil: 1000,
    medio: 2000,
    dificil: 3000
  };
  const [novaPergunta, setNovaPergunta] = useState({
    enunciado: '',
    alternativas: Array(5).fill(0).map(() => ({ texto: '', correta: false })),
    explicacao: '',
    pontuacao: 2, // Valor padrão mais razoável
    tempo: 60     // 1 minuto padrão
  });
  const [salvando, setSalvando] = useState(false);
  const [editandoPergunta, setEditandoPergunta] = useState(null);
  const { theme } = useTheme();

  useEffect(() => {
    async function fetchPerguntas() {
      setLoading(true);
      setErro('');
      try {
        const res = await apiFetch(`/quiz/${quizId}`);
        if (!res.ok) {
          throw new Error(`Erro ${res.status}: ${res.statusText}`);
        }
        const quiz = await res.json();
        console.log('Quiz data:', quiz); // Debug
        setPerguntas(quiz.Pergunta || []);
      } catch (err) {
        console.error('Erro ao carregar perguntas:', err);
        setErro(`Erro ao carregar perguntas: ${err.message}`);
      } finally {
        setLoading(false);
      }
    }
    fetchPerguntas();
  }, [quizId, salvando]);

  function handleAlternativaChange(idx, field, value) {
    setNovaPergunta(p => ({
      ...p,
      alternativas: p.alternativas.map((alt, i) =>
        i === idx ? { ...alt, [field]: value } : alt
      )
    }));
  }

  // Função para excluir pergunta
  async function handleExcluirPergunta(perguntaId) {
    if (!confirm('Tem certeza que deseja excluir esta pergunta?')) return;
    
    setSalvando(true);
    setErro('');
    try {
      const res = await apiFetch(`/quiz/${quizId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ perguntaId })
      });
      if (!res.ok) throw new Error('Erro ao excluir pergunta');
      
      // Recarregar perguntas
      const reloadRes = await apiFetch(`/quiz/${quizId}`);
      if (reloadRes.ok) {
        const quiz = await reloadRes.json();
        setPerguntas(quiz.Pergunta || []);
      }
    } catch (err) {
      setErro(err.message);
    } finally {
      setSalvando(false);
    }
  }

  // Função para iniciar edição de pergunta
  function iniciarEdicaoPergunta(pergunta) {
    const alternativasEditando = pergunta.respostas?.map((resp, idx) => ({
      texto: resp.texto,
      correta: idx === pergunta.correta,
      explicacao: resp.explicacao || ''
    })) || Array(5).fill(0).map(() => ({ texto: '', correta: false }));

    setEditandoPergunta({
      ...pergunta,
      alternativas: alternativasEditando
    });
  }

  // Função para salvar edição de pergunta
  async function handleSalvarEdicao(e) {
    e.preventDefault();
    setSalvando(true);
    setErro('');
    
    try {
      // Validações
      if (!editandoPergunta.alternativas.some(a => a.correta)) {
        setErro('Marque uma alternativa como correta.');
        setSalvando(false);
        return;
      }

      const respostas = editandoPergunta.alternativas.map((alt, idx) => ({
        letra: String.fromCharCode(65 + idx),
        texto: alt.texto,
        explicacao: alt.explicacao || ''
      }));
      
      const correta = editandoPergunta.alternativas.findIndex(alt => alt.correta);
      
      const payload = {
        perguntaId: editandoPergunta.id,
        enunciado: editandoPergunta.enunciado,
        respostas,
        correta,
        explicacao: editandoPergunta.explicacao,
        tipo: 'multipla_escolha',
        pontuacao: editandoPergunta.pontuacao,
        tempo: editandoPergunta.tempo
      };

      const res = await apiFetch(`/quiz/${quizId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!res.ok) throw new Error('Erro ao editar pergunta');
      
      setEditandoPergunta(null);
      
      // Recarregar perguntas
      const reloadRes = await apiFetch(`/quiz/${quizId}`);
      if (reloadRes.ok) {
        const quiz = await reloadRes.json();
        setPerguntas(quiz.Pergunta || []);
      }
    } catch (err) {
      setErro(err.message);
    } finally {
      setSalvando(false);
    }
  }

  async function handleAddPergunta(e) {
    e.preventDefault();
    setSalvando(true);
    setErro('');
    try {
      // Validação: 5 alternativas e pelo menos uma correta
      if (novaPergunta.alternativas.length !== 5) {
        setErro('A pergunta deve ter exatamente 5 alternativas.');
        setSalvando(false);
        return;
      }
      if (!novaPergunta.alternativas.some(a => a.correta)) {
        setErro('Marque pelo menos uma alternativa como correta.');
        setSalvando(false);
        return;
      }
      // Montar respostas no formato do backend (apenas múltipla escolha)
      const respostas = novaPergunta.alternativas.map((alt, idx) => ({
        letra: String.fromCharCode(65 + idx),
        texto: alt.texto,
        explicacao: alt.explicacao || ''
      }));
      
      // Encontrar qual alternativa está marcada como correta
      const correta = novaPergunta.alternativas.findIndex(alt => alt.correta);
      if (correta === -1) {
        setErro('Marque uma alternativa como correta.');
        setSalvando(false);
        return;
      }
      
      const payload = {
        enunciado: novaPergunta.enunciado,
        respostas,
        correta,
        explicacao: novaPergunta.explicacao,
        tipo: 'multipla_escolha', // Sempre múltipla escolha
        pontuacao: novaPergunta.pontuacao,
        tempo: novaPergunta.tempo
      };
      // Usar o endpoint de editar quiz para adicionar pergunta
      const res = await apiFetch(`/quiz/${quizId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          perguntaId: null, // nova pergunta
          ...payload
        })
      });
      if (!res.ok) throw new Error('Erro ao adicionar pergunta');
      setNovaPergunta({
        enunciado: '', tipo: 'multipla_escolha', alternativas: Array(5).fill(0).map(() => ({ texto: '', correta: false })), explicacao: '', pontuacao: 1, tempo: 30
      });
    } catch (err) {
      setErro(err.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div style={{
      background: theme.box,
      border: `2px solid ${theme.accent}`,
      borderRadius: 12,
      boxShadow: theme.boxShadow,
      padding: 32,
      minWidth: 340,
      maxWidth: 540,
      margin: '0 auto',
    }}>
      <h2 style={{ color: theme.accent, marginBottom: 18, fontFamily: 'Fira Mono, monospace' }}>
        📝 Gerenciar Perguntas
      </h2>
      {loading ? <div style={{ color: theme.color }}>Carregando...</div> : (
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, marginBottom: 24 }}>
          {perguntas.length === 0 ? <li style={{ color: theme.color, opacity: 0.7 }}>Nenhuma pergunta ainda.</li> :
            perguntas.map((p, idx) => (
              <li key={p.id} style={{
                background: theme.background,
                border: `1.5px solid ${theme.accent}`,
                borderRadius: 8,
                padding: '12px 10px',
                color: theme.color,
                marginBottom: 10,
                fontFamily: 'Fira Mono, monospace',
                fontWeight: 500,
                fontSize: 15,
                position: 'relative'
              }}>
                <div style={{ paddingRight: 80 }}>
                  <div style={{ marginBottom: 6 }}>
                    <b>{idx + 1}.</b> {p.enunciado}
                  </div>
                  <div style={{ fontSize: 13, opacity: 0.7, marginTop: 4 }}>
                    Pontos: {p.pontuacao} • Tempo: {p.tempo}s • {p.respostas?.length || 0} alternativas
                  </div>
                  {p.explicacao && (
                    <div style={{ fontSize: 13, opacity: 0.7, marginTop: 2 }}>
                      Explicação: {p.explicacao}
                    </div>
                  )}
                </div>
                
                {/* Botões de ação */}
                <div style={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  display: 'flex',
                  gap: 4
                }}>
                  <button
                    onClick={() => iniciarEdicaoPergunta(p)}
                    style={{
                      background: theme.accent,
                      color: theme.buttonColor,
                      border: 'none',
                      borderRadius: 4,
                      padding: '4px 8px',
                      fontSize: 11,
                      cursor: 'pointer',
                      fontWeight: 'bold'
                    }}
                    title="Editar pergunta"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => handleExcluirPergunta(p.id)}
                    style={{
                      background: '#ff3860',
                      color: 'white',
                      border: 'none',
                      borderRadius: 4,
                      padding: '4px 8px',
                      fontSize: 11,
                      cursor: 'pointer',
                      fontWeight: 'bold'
                    }}
                    title="Excluir pergunta"
                  >
                    🗑️
                  </button>
                </div>
              </li>
            ))}
        </ul>
      )}
      <form onSubmit={handleAddPergunta} style={{ marginTop: 18 }}>
        <h3 style={{ color: theme.accent, marginBottom: 8 }}>Adicionar nova pergunta</h3>
        <input
          type="text"
          placeholder="Enunciado"
          value={novaPergunta.enunciado}
          onChange={e => setNovaPergunta(p => ({ ...p, enunciado: e.target.value }))}
          required
          style={{ width: '100%', marginBottom: 8, padding: 8, background: theme.background, color: theme.color, border: `1px solid ${theme.accent}`, borderRadius: 4 }}
        />
        <div style={{ 
          width: '100%', 
          marginBottom: 8, 
          padding: 8, 
          background: theme.background, 
          color: theme.color, 
          border: `1px solid ${theme.accent}`, 
          borderRadius: 4,
          fontSize: 14,
          fontWeight: 500
        }}>
          📝 Pergunta de Múltipla Escolha (5 alternativas)
        </div>
        <div style={{ marginBottom: 8 }}>
          <b style={{ color: theme.accent }}>Alternativas (5 obrigatórias):</b>
            {novaPergunta.alternativas.map((alt, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <span style={{ color: theme.accent, fontWeight: 700 }}>{String.fromCharCode(65 + idx)})</span>
                <input
                  type="text"
                  placeholder={`Alternativa ${idx + 1}`}
                  value={alt.texto}
                  onChange={e => handleAlternativaChange(idx, 'texto', e.target.value)}
                  style={{ flex: 1, padding: 6, background: theme.background, color: theme.color, border: `1px solid ${theme.accent}`, borderRadius: 4 }}
                  required
                />
                <label style={{ fontSize: 13, color: theme.color }}>
                  <input
                    type="checkbox"
                    checked={alt.correta}
                    onChange={e => handleAlternativaChange(idx, 'correta', e.target.checked)}
                  /> Correta
                </label>
                <input
                  type="text"
                  placeholder="Explicação (opcional)"
                  value={alt.explicacao || ''}
                  onChange={e => handleAlternativaChange(idx, 'explicacao', e.target.value)}
                  style={{ flex: 1, padding: 6, background: theme.background, color: theme.color, border: `1px solid ${theme.accent}`, borderRadius: 4 }}
                />
              </div>
            ))}
        </div>
        <input
          type="text"
          placeholder="Explicação (opcional)"
          value={novaPergunta.explicacao}
          onChange={e => setNovaPergunta(p => ({ ...p, explicacao: e.target.value }))}
          style={{ width: '100%', marginBottom: 8, padding: 8, background: theme.background, color: theme.color, border: `1px solid ${theme.accent}`, borderRadius: 4 }}
        />
        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          <div style={{ flex: 1 }}>
            <label style={{ 
              color: theme.color, 
              fontSize: 12, 
              fontWeight: 500, 
              marginBottom: 4,
              display: 'block'
            }}>
              🎯 Pontos (1-20):
            </label>
            <input
              type="number"
              min={1}
              max={20}
              value={novaPergunta.pontuacao}
              onChange={e => setNovaPergunta(p => ({ ...p, pontuacao: Number(e.target.value) }))}
              style={{ 
                width: '100%', 
                padding: 8, 
                background: theme.background, 
                color: theme.color, 
                border: `1px solid ${theme.accent}`, 
                borderRadius: 4 
              }}
              required
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ 
              color: theme.color, 
              fontSize: 12, 
              fontWeight: 500, 
              marginBottom: 4,
              display: 'block'
            }}>
              ⏱️ Tempo (5-600s):
            </label>
            <input
              type="number"
              min={5}
              max={600}
              value={novaPergunta.tempo}
              onChange={e => setNovaPergunta(p => ({ ...p, tempo: Number(e.target.value) }))}
              style={{ 
                width: '100%', 
                padding: 8, 
                background: theme.background, 
                color: theme.color, 
                border: `1px solid ${theme.accent}`, 
                borderRadius: 4 
              }}
              required
            />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <button type="button" onClick={onClose} style={{ background: theme.background, color: theme.color, border: `1px solid ${theme.accent}`, borderRadius: 4, padding: '8px 18px', fontWeight: 'bold', cursor: 'pointer' }}>Fechar</button>
          <button type="submit" disabled={salvando} style={{ background: theme.buttonBg, color: theme.buttonColor, border: `2px solid ${theme.accent}`, borderRadius: 4, padding: '8px 18px', fontWeight: 'bold', cursor: 'pointer' }}>{salvando ? 'Salvando...' : 'Adicionar'}</button>
        </div>
        {erro && <div style={{ color: '#ff3860', marginTop: 10 }}>{erro}</div>}
      </form>
    </div>
  );
}
