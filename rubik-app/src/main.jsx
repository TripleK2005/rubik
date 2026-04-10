import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// StrictMode intentionally removed – prevents Three.js double mount in dev
createRoot(document.getElementById('root')).render(<App />)
