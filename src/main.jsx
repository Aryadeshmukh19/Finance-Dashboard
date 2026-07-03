import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { FinloProvider } from './lib/FinloContext.jsx'
import './styles/global.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <FinloProvider>
      <App />
    </FinloProvider>
  </React.StrictMode>,
)
