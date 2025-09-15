
import React, { useState } from 'react';
import './Login.css';
import { useTheme } from '../components/ThemeProviderCustom';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha })
      });
      if (!res.ok) throw new Error('Credenciais inválidas');
      const data = await res.json();
      localStorage.setItem('token', data.token);
      // Salva papel do usuário para redirecionamento
      if (data.perfil) {
        // Salva como 'Perfil' (maiúsculo) para compatibilidade com App.jsx
        localStorage.setItem('user', JSON.stringify({ Perfil: data.perfil }));
        // Redirecionar baseado no role
        if (data.perfil === 'professor') {
          navigate('/meus-quizzes');
        } else if (data.perfil === 'aluno') {
          navigate('/quizzes');
        } else {
          navigate('/home');
        }
      } else {
        navigate('/home');
      }
    } catch (err) {
      setErro(err.message);
    }
  };

  const { theme } = useTheme();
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
      <h1>Login</h1>
      <form onSubmit={handleSubmit}>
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
          style={{
            background: theme.buttonBg,
            color: theme.buttonColor,
            border: `2px solid ${theme.accent}`,
          }}
        >
          Entrar
        </button>
      </form>
      {erro && <div className="erro">{erro}</div>}
    </div>
  );
}
