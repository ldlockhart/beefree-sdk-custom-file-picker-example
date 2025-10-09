import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
// import './index.css'; // Assuming styles will be added later

// Find the root element where the React app will attach itself.
const rootElement = document.getElementById('root');

if (rootElement) {
  // Use createRoot to initialize the React application, which is the modern standard.
  ReactDOM.createRoot(rootElement).render(
    // We use React.StrictMode only during development to catch potential problems.
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
} else {
  // Good practice to log an error if the host element is missing.
  console.error("Failed to find root element with ID 'root' in index.html.");
}
