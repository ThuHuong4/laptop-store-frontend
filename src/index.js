import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css'; // DÒNG NÀY PHẢI CÓ
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);