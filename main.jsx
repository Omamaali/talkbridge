import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import App from './App.jsx';
import OfokPage from './OfokPage.jsx';
import NotFound from './NotFound.jsx';
import TalkBridgePage from './TalkBridgePage.jsx';
import TalkBridgePasswordPage from './TalkBridgePasswordPage.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TalkBridgePage />} />
        <Route path="/portal" element={<App />} />
        <Route path="/services/ofok" element={<OfokPage />} />
        <Route path="/talkbridge" element={<TalkBridgePage />} />
        <Route path="/talkbridge/password" element={<TalkBridgePasswordPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
