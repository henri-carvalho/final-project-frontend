import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import './Login.css';
import { useTheme } from '../components/ThemeProviderCustom';

import { useNavigate } from 'react-router-dom';

export default function Cadastro() {
  const [role, setRole] = useState('aluno');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    setSucesso('');
    setLoading(true);
    const payload = { nome, email, senha, role };
    console.log('Enviando cadastro:', payload);
    try {
      const res = await apiFetch('/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      let backendData = null;
      try {
        backendData = await res.clone().json();
        console.log('Resposta do backend:', backendData);
      } catch (e) {
        console.log('Resposta do backend não é JSON');
      }
      if (!res.ok) {
        let msg = 'Erro ao cadastrar';
        if (backendData) {
          // Se vier um objeto com { error: ... }
          if (backendData.error) msg = backendData.error;
          else if (backendData.erro) msg = backendData.erro;
          else if (backendData.message) msg = backendData.message;
          else if (backendData.senha) msg = backendData.senha;
          else if (typeof backendData === 'string') msg = backendData;
        }
        setErro(msg);
        return;
      }
  setSucesso('Cadastro realizado com sucesso!');
  setNome(''); setEmail(''); setSenha('');
    } catch (err) {
      setErro(err.message);
    } finally {
      setLoading(false);
    }
  };

  const { theme } = useTheme();

  useEffect(() => {
    if (sucesso === 'Cadastro realizado com sucesso!') {
      const timer = setTimeout(() => {
        navigate('/login', { replace: true });
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [sucesso, navigate]);

  return (
    <div
      className="login-container"
      style={{
        background: theme.box,
        color: theme.color,
        border: `2px solid ${theme.accent}`,
        boxShadow: theme.boxShadow,
      }}
    >
      <h1>Cadastro</h1>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
        <button
          type="button"
          onClick={() => setRole('aluno')}
          style={{
            background: role === 'aluno' ? theme.buttonBg : theme.background,
            color: role === 'aluno' ? theme.buttonColor : theme.color,
            border: `2px solid ${theme.accent}`,
            marginRight: 8,
          }}
        >
          Aluno
        </button>
        <button
          type="button"
          onClick={() => setRole('professor')}
          style={{
            background: role === 'professor' ? theme.buttonBg : theme.background,
            color: role === 'professor' ? theme.buttonColor : theme.color,
            border: `2px solid ${theme.accent}`,
          }}
        >
          Professor
        </button>
      </div>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Nome"
          value={nome}
          onChange={e => setNome(e.target.value)}
          required
          style={{
            background: theme.background,
            color: theme.color,
            border: `1px solid ${theme.accent}`,
          }}
        />
        <input
          type="text"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          style={{
            background: theme.background,
            color: theme.color,
            border: `1px solid ${theme.accent}`,
          }}
        />
        <input
          type="password"
          placeholder="Senha"
          value={senha}
          onChange={e => setSenha(e.target.value)}
          required
          style={{
            background: theme.background,
            color: theme.color,
            border: `1px solid ${theme.accent}`,
          }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            background: theme.buttonBg,
            color: theme.buttonColor,
            border: `2px solid ${theme.accent}`,
          }}
        >
          {loading ? 'Cadastrando...' : 'Cadastrar'}
        </button>
      </form>
      {erro && <div className="erro">{erro}</div>}
      {sucesso && <div style={{ color: theme.accent, marginTop: 10, textAlign: 'center' }}>{sucesso}</div>}
    </div>
  );
}
