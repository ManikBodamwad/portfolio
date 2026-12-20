import { createRoot } from 'react-dom/client'
import { inject } from '@vercel/analytics'
import App from './App.jsx'
import './styles.css'

createRoot(document.getElementById('root')).render(<App />)

// Vercel Web Analytics: cookieless page-view counts. No-op on localhost.
inject()
