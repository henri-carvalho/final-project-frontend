
import React, { useState } from 'react';
import './Home.css';
import Login from './Login';
import Cadastro from './Cadastro';
import { useTheme } from '../components/ThemeProviderCustom';

export default function Home() {
  const [modal, setModal] = useState(null); // 'login' | 'cadastro' | null

  const { theme } = useTheme();
  return (
    <div className="home-outer" style={{ background: theme.background }}>
      <div
        className="home-container"
        style={{
          background: theme.box,
          color: theme.color,
          border: `2px solid ${theme.accent}`,
          boxShadow: theme.boxShadow,
        }}
      >
        <h1>Bem-vindo ao Final Project Quiz!</h1>
        <p>
          Teste seus conhecimentos em quizzes gamificados, acompanhe seu progresso, desafie amigos e conquiste pontos!
        </p>
        <div style={{ margin: '32px 0' }}>
          <button
            onClick={() => setModal('login')}
            style={{
              background: theme.buttonBg,
              color: theme.buttonColor,
              border: `2px solid ${theme.accent}`,
              marginRight: 8,
            }}
          >
            Login
          </button>
          <button
            onClick={() => setModal('cadastro')}
            style={{
              background: theme.buttonBg,
              color: theme.buttonColor,
              border: `2px solid ${theme.accent}`,
            }}
          >
            Cadastro
          </button>
        </div>
        {modal === 'login' && (
          <div className="modal-bg" onClick={() => setModal(null)}>
            <div className="modal-box" style={{ background: theme.box, border: `2px solid ${theme.accent}` }} onClick={e => e.stopPropagation()}>
              <Login />
              <button onClick={() => setModal(null)} style={{ marginTop: 16, background: theme.buttonBg, color: theme.buttonColor, border: `2px solid ${theme.accent}` }}>Fechar</button>
            </div>
          </div>
        )}
        {modal === 'cadastro' && (
          <div className="modal-bg" onClick={() => setModal(null)}>
            <div className="modal-box" style={{ background: theme.box, border: `2px solid ${theme.accent}` }} onClick={e => e.stopPropagation()}>
              <Cadastro />
              <button onClick={() => setModal(null)} style={{ marginTop: 16, background: theme.buttonBg, color: theme.buttonColor, border: `2px solid ${theme.accent}` }}>Fechar</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
