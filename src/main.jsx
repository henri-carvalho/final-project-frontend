

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import ThemeProviderCustom from './components/ThemeProviderCustom';
import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  document.body.innerHTML += '<div style="color:red">Erro: root não encontrado</div>';
} else {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <ThemeProviderCustom>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ThemeProviderCustom>
    </React.StrictMode>
  );
}
