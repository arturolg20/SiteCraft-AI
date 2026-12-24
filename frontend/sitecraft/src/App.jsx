import { Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import LandingPage from './pages/LandingPage'
import TemplateGallery from './pages/TemplateGallery'
import CreationWizard from './pages/CreationWizard'
import GenerationStatus from './pages/GenerationStatus'
import LivePreview from './pages/LivePreview'
import Dashboard from './pages/Dashboard'

export default function App() {
  return (
    <AppProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/templates" element={<TemplateGallery />} />
        <Route path="/wizard" element={<CreationWizard />} />
        <Route path="/generating" element={<GenerationStatus />} />
        <Route path="/preview" element={<LivePreview />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppProvider>
  )
}
