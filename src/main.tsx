import {MaintenanceProvider} from './components/Maintenance';
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { startMetrika } from './metrika.ts'
const stopMetrika = startMetrika()
if (import.meta.hot) import.meta.hot.dispose(stopMetrika)
import './theme.css'
import './design-system.css'
import './plata-system.css'
import './pages/PlataPages.css'
import { startTrafficTracking } from './traffic.ts'

const stopTrafficTracking = startTrafficTracking()
if (import.meta.hot) import.meta.hot.dispose(stopTrafficTracking)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MaintenanceProvider><App /></MaintenanceProvider>
  </StrictMode>,
)
