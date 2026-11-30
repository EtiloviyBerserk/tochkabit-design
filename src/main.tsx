import {MaintenanceProvider} from './components/Maintenance';
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { PhoneCalculatorPreview } from './components/PhoneCalculatorPreview'
import { startMetrika } from './metrika.ts'
const previewParams = new URLSearchParams(window.location.search)
const phonePreview = previewParams.get('phone-preview') === '1'
const requestedPhoneMode = previewParams.get('mode')
const phoneMode = requestedPhoneMode === 'sell' || requestedPhoneMode === 'crypto' ? requestedPhoneMode : 'buy'
const stopMetrika = phonePreview ? () => {} : startMetrika()
if (import.meta.hot) import.meta.hot.dispose(stopMetrika)
import './theme.css'
import './design-system.css'
import './plata-system.css'
import './pages/PlataPages.css'
import { startTrafficTracking } from './traffic.ts'

const stopTrafficTracking = phonePreview ? () => {} : startTrafficTracking()
if (import.meta.hot) import.meta.hot.dispose(stopTrafficTracking)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MaintenanceProvider>{phonePreview ? <PhoneCalculatorPreview mode={phoneMode}/> : <App />}</MaintenanceProvider>
  </StrictMode>,
)
