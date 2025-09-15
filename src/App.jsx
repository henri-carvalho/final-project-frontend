

import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Login from './pages/Login';
import Home from './pages/Home';
import QuizzesAluno from './pages/QuizzesAluno';
import Cadastro from './pages/Cadastro';
import ThemeToggle from './components/ThemeToggle';
import Header from './components/Header';
import QuizzesProfessor from './pages/QuizzesProfessor';
import QuizEmAndamento from './pages/QuizEmAndamento';
import ResultadoQuiz from './pages/ResultadoQuiz';

export default function App() {
function RedirectByRole() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  if (user && user.Perfil === 'professor') {
    return <Navigate to="/meus-quizzes" replace />;
  } else if (user && user.Perfil === 'aluno') {
    return <Navigate to="/quizzes" replace />;
  }
  return <Navigate to="/home" replace />;
}

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Checa se acabou de logar e redireciona conforme o papel
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user && user.Perfil) {
      if (
        location.pathname === '/login' ||
        location.pathname === '/home' ||
        location.pathname === '/'
      ) {
        if (user.Perfil === 'professor') {
          navigate('/meus-quizzes', { replace: true });
        } else if (user.Perfil === 'aluno') {
          navigate('/quizzes', { replace: true });
        }
      }
    }
  }, [location, navigate]);

  return (
    <>
      <Header />
      <Routes>
        <Route path="/home" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/quizzes" element={<QuizzesAluno />} />
        <Route path="/quiz/:quizId" element={<QuizEmAndamento />} />
        <Route path="/quiz/:quizId/resultado" element={<ResultadoQuiz />} />
        <Route path="/meus-quizzes" element={<QuizzesProfessor />} />
        <Route path="/admin" element={<div>Admin</div>} />
        <Route path="/professor" element={<div>Professor</div>} />
        <Route path="/" element={<RedirectByRole />} />
        <Route path="*" element={<Navigate to="/home" />} />
      </Routes>
      <ThemeToggle />
    </>
  );
}
