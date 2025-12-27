import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css'; // We'll create this file next
import App from './App';     // We'll create this file next

// Get the root element from the DOM
const container = document.getElementById('root');
const root = ReactDOM.createRoot(container);

// Render your main App component into the root element
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);