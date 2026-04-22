import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { useAuth } from './hooks/useAuth'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import VerifyOtp from './pages/VerifyOtp'
import Dashboard from './pages/Dashboard'
import Analytics from './pages/Analytics'
import Privacy from './pages/Privacy'
import Terms from './pages/Terms'
import AuthCallback from './pages/AuthCallback'
import HowItWorks from './pages/HowItWorks'
import Demo from './pages/Demo'
import Donate from './pages/Donate'
import { ScrollToTop } from './components/ScrollToTop'

const pageMotion = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.2 },
}

function Page({ children }) {
  return (
    <motion.div {...pageMotion} className="min-h-screen">
      {children}
    </motion.div>
  )
}

function ProtectedRoute({ children }) {
  const { token } = useAuth()
  const location = useLocation()

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return children
}

function AnimatedRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <Page>
              <Landing />
            </Page>
          }
        />
        <Route
          path="/login"
          element={
            <Page>
              <Login />
            </Page>
          }
        />
        <Route
          path="/register"
          element={
            <Page>
              <Register />
            </Page>
          }
        />
        <Route
          path="/verify-otp"
          element={
            <Page>
              <VerifyOtp />
            </Page>
          }
        />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route
          path="/how-it-works"
          element={
            <Page>
              <HowItWorks />
            </Page>
          }
        />
        <Route
          path="/demo"
          element={
            <Page>
              <Demo />
            </Page>
          }
        />
        <Route
          path="/donate"
          element={
            <Page>
              <Donate />
            </Page>
          }
        />
        <Route
          path="/privacy"
          element={
            <Page>
              <Privacy />
            </Page>
          }
        />
        <Route
          path="/terms"
          element={
            <Page>
              <Terms />
            </Page>
          }
        />
        <Route
          path="/dashboard"
          element={
            <Page>
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            </Page>
          }
        />
        <Route
          path="/analytics/:linkId"
          element={
            <Page>
              <ProtectedRoute>
                <Analytics />
              </ProtectedRoute>
            </Page>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <AnimatedRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
