import React, { useState } from 'react';
import { apiFetch } from '../services/api';
import { useTheme } from './ThemeProviderCustom';

export default function EditarQuizModal({ quiz, onClose, onSave }) {
  const { theme } = useTheme();
  const [dadosQuiz, setDadosQuiz] = useState({
    titulo: quiz.titulo || '',
    descricao: quiz.descricao || '',
    dificuldade: quiz.dificuldade || 'facil'
  });
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setSalvando(true);
    setErro('');

    try {
      const res = await apiFetch(`/quiz/${quiz.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dadosQuiz)
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Erro ${res.status}: ${errorText}`);
      }

      onSave(); // Callback para atualizar lista
    } catch (err) {
      console.error('Erro ao editar quiz:', err);
      setErro(err.message);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div style={{
      background: theme.box,
      border: `2px solid ${theme.accent}`,
      borderRadius: 12,
      boxShadow: theme.boxShadow,
      padding: 32,
      minWidth: 400,
      maxWidth: 500,
      margin: '0 auto',
    }}>
      <h2 style={{ 
        color: theme.accent, 
        marginBottom: 24,
        textAlign: 'center',
        fontFamily: 'Fira Mono, monospace'
      }}>
        Editar Quiz
      </h2>

      <form onSubmit={handleSave}>
        {/* Título */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ 
            color: theme.color, 
            fontWeight: 500, 
            marginBottom: 8,
            display: 'block',
            fontFamily: 'Fira Mono, monospace'
          }}>
            Título:
          </label>
          <input
            type="text"
            value={dadosQuiz.titulo}
            onChange={e => setDadosQuiz({ ...dadosQuiz, titulo: e.target.value })}
            required
            style={{
              width: '100%',
              padding: 10,
              background: theme.background,
              color: theme.color,
              border: `1px solid ${theme.accent}`,
              borderRadius: 6,
              fontSize: 16,
              fontFamily: 'Fira Mono, monospace'
            }}
          />
        </div>

        {/* Descrição */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ 
            color: theme.color, 
            fontWeight: 500, 
            marginBottom: 8,
            display: 'block',
            fontFamily: 'Fira Mono, monospace'
          }}>
            Descrição (opcional):
          </label>
          <textarea
            value={dadosQuiz.descricao}
            onChange={e => setDadosQuiz({ ...dadosQuiz, descricao: e.target.value })}
            rows={3}
            style={{
              width: '100%',
              padding: 10,
              background: theme.background,
              color: theme.color,
              border: `1px solid ${theme.accent}`,
              borderRadius: 6,
              fontSize: 14,
              fontFamily: 'Fira Mono, monospace',
              resize: 'vertical'
            }}
          />
        </div>

        {/* Dificuldade */}
        <div style={{ marginBottom: 24 }}>
          <label style={{ 
            color: theme.color, 
            fontWeight: 500, 
            marginBottom: 8,
            display: 'block',
            fontFamily: 'Fira Mono, monospace'
          }}>
            Dificuldade:
          </label>
          <select
            value={dadosQuiz.dificuldade}
            onChange={e => setDadosQuiz({ ...dadosQuiz, dificuldade: e.target.value })}
            style={{
              width: '100%',
              padding: 10,
              background: theme.background,
              color: theme.color,
              border: `1px solid ${theme.accent}`,
              borderRadius: 6,
              fontSize: 16,
              fontFamily: 'Fira Mono, monospace'
            }}
          >
            <option value="facil">Fácil</option>
            <option value="medio">Médio</option>
            <option value="dificil">Difícil</option>
          </select>
        </div>

        {/* Info sobre pontuação */}
        <div style={{ 
          marginBottom: 24, 
          fontSize: 13, 
          opacity: 0.7, 
          color: theme.color,
          textAlign: 'center',
          fontStyle: 'italic'
        }}>
          💡 A pontuação total ({quiz.pontuacaoTotal} pts) é calculada automaticamente<br/>
          somando os pontos de cada pergunta ({quiz.Pergunta?.length || 0} perguntas)
        </div>

        {/* Botões */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <button 
            type="button" 
            onClick={onClose}
            style={{ 
              background: theme.background, 
              color: theme.color, 
              border: `1px solid ${theme.accent}`, 
              borderRadius: 6, 
              padding: '10px 20px', 
              fontWeight: 'bold', 
              cursor: 'pointer',
              fontFamily: 'Fira Mono, monospace'
            }}
          >
            Cancelar
          </button>
          <button 
            type="submit" 
            disabled={salvando}
            style={{ 
              background: theme.buttonBg, 
              color: theme.buttonColor, 
              border: `2px solid ${theme.accent}`, 
              borderRadius: 6, 
              padding: '10px 20px', 
              fontWeight: 'bold', 
              cursor: salvando ? 'not-allowed' : 'pointer',
              opacity: salvando ? 0.6 : 1,
              fontFamily: 'Fira Mono, monospace'
            }}
          >
            {salvando ? 'Salvando...' : 'Salvar'}
          </button>
        </div>

        {erro && (
          <div style={{ 
            color: '#ff3860', 
            marginTop: 16, 
            textAlign: 'center',
            fontSize: 14
          }}>
            {erro}
          </div>
        )}
      </form>
    </div>
  );
}
