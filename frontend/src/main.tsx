import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { unlockSoundsOnFirstTouch } from './sfx'
import { unlockSpeechOnFirstTouch } from './speech'

unlockSpeechOnFirstTouch()
unlockSoundsOnFirstTouch()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
