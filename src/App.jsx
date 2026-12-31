import { Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import ContactSubmissions from './pages/ContactSubmissions'
import VoiceLeads from './pages/VoiceLeads'
import DemoRequests from './pages/DemoRequests'
import TutorContacts from './pages/TutorContacts'
import VoiceRateLimits from './pages/VoiceRateLimits'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<ContactSubmissions />} />
          <Route path="voice-leads" element={<VoiceLeads />} />
          <Route path="demo-requests" element={<DemoRequests />} />
          <Route path="tutor-contacts" element={<TutorContacts />} />
          <Route path="voice-rate-limits" element={<VoiceRateLimits />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}
