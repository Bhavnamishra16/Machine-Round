import React from 'react';
import { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './auth';
import App from './App';
import './styles.css';

function BootMarker() {
  useEffect(() => { document.getElementById('root').dataset.appReady = 'true'; }, []);
  return null;
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode><BrowserRouter><AuthProvider><><App /><BootMarker /></></AuthProvider></BrowserRouter></React.StrictMode>
);
