import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 1000,
          style: {
            background: 'rgba(255,255,255,0.9)',
            backdropFilter: 'blur(10px)',
            borderRadius: '8px',
            border: '1px solid rgba(167,139,250,0.2)',
          },
          success: { style: { borderLeft: '4px solid #22c55e' } },
          error: { style: { borderLeft: '4px solid #ef4444' } },
        }}
      />
    </BrowserRouter>
  </StrictMode>,
)
