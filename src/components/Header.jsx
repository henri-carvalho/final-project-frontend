import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from './ThemeProviderCustom';

export default function Header() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/home');
  };

  const handleNavigateHome = () => {
    if (user.Perfil === 'professor') {
      navigate('/meus-quizzes');
    } else if (user.Perfil === 'aluno') {
      navigate('/quizzes');
    } else {
      navigate('/home');
    }
  };

  // Não mostrar header se não estiver logado ou em páginas de login/cadastro
  if (!token || window.location.pathname === '/login' || window.location.pathname === '/cadastro' || window.location.pathname === '/home') {
    return null;
  }

  return (
    <header style={{
      background: theme.box,
      border: `2px solid ${theme.accent}`,
      borderRadius: '0 0 12px 12px',
      padding: '12px 20px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20,
      boxShadow: theme.boxShadow,
      position: 'sticky',
      top: 0,
      zIndex: 100,
      flexWrap: 'wrap',
      gap: 12
    }}>
      {/* Logo/Title */}
      <div 
        onClick={handleNavigateHome}
        style={{
          color: theme.accent,
          fontSize: 20,
          fontWeight: 'bold',
          fontFamily: 'Fira Mono, monospace',
          cursor: 'pointer',
          textShadow: `0 0 10px ${theme.accent}44`
        }}
      >
        QUIZ SYSTEM
      </div>

      {/* User Info & Actions */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16
      }}>
        {/* User Role Badge */}
        <div style={{
          background: theme.accent,
          color: theme.buttonColor,
          padding: '4px 12px',
          borderRadius: 16,
          fontSize: 12,
          fontWeight: 'bold',
          fontFamily: 'Fira Mono, monospace',
          textTransform: 'uppercase'
        }}>
          {user.Perfil || 'USER'}
        </div>

        {/* Navigation Links */}
        <div style={{
          display: 'flex',
          gap: 12,
          alignItems: 'center',
          flexWrap: 'wrap'
        }}>
          {user.Perfil === 'professor' && (
            <button
              onClick={() => navigate('/meus-quizzes')}
              style={{
                background: 'transparent',
                color: theme.color,
                border: `1px solid ${theme.accent}`,
                borderRadius: 6,
                padding: '6px 12px',
                fontSize: 12,
                fontFamily: 'Fira Mono, monospace',
                cursor: 'pointer',
                opacity: window.location.pathname === '/meus-quizzes' ? 1 : 0.7
              }}
            >
              Meus Quizzes
            </button>
          )}
          
          {user.Perfil === 'aluno' && (
            <>
              <button
                onClick={() => navigate('/quizzes')}
                style={{
                  background: 'transparent',
                  color: theme.color,
                  border: `1px solid ${theme.accent}`,
                  borderRadius: 6,
                  padding: '6px 12px',
                  fontSize: 12,
                  fontFamily: 'Fira Mono, monospace',
                  cursor: 'pointer',
                  opacity: window.location.pathname === '/quizzes' ? 1 : 0.7
                }}
              >
                Quizzes
              </button>
              <button
                onClick={() => navigate('/quizzes-respondidos')}
                style={{
                  background: 'transparent',
                  color: theme.color,
                  border: `1px solid ${theme.accent}`,
                  borderRadius: 6,
                  padding: '6px 12px',
                  fontSize: 12,
                  fontFamily: 'Fira Mono, monospace',
                  cursor: 'pointer',
                  opacity: window.location.pathname === '/quizzes-respondidos' ? 1 : 0.7
                }}
              >
                Histórico
              </button>
            </>
          )}
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          style={{
            background: '#ff3860',
            color: 'white',
            border: '2px solid #ff3860',
            borderRadius: 6,
            padding: '6px 12px',
            fontSize: 12,
            fontFamily: 'Fira Mono, monospace',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          SAIR
        </button>
      </div>
    </header>
  );
}
