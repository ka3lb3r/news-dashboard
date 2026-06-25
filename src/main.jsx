import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { AppStoreProvider } from './context/AppStore.jsx';
import './styles/index.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppStoreProvider>
      <App />
    </AppStoreProvider>
  </React.StrictMode>,
);
