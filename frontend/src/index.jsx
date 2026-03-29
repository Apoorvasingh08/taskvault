// frontend/src/index.js
// React entry point — mounts the App component into the DOM

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Reset default browser styles globally
const style = document.createElement('style');
style.textContent = `
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
  input, textarea, select, button { font-family: inherit; }
`;
document.head.appendChild(style);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<React.StrictMode><App /></React.StrictMode>);
