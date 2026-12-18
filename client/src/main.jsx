// main.jsx: the starting point of the React app.
// Wraps the app in: the router (URLs -> pages), the auth provider (logged-in user)
// and the toast container (small pop-up messages).
//
// Note: React.StrictMode is NOT used. In development it runs every effect twice,
// which would count every listing view twice. (It has no effect in production.)
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import ErrorBoundary from './components/common/ErrorBoundary';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      {/* reducedMotion="user": people who turned off animations in their OS settings get none */}
      <MotionConfig reducedMotion="user">
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </MotionConfig>
      <Toaster position="top-center" toastOptions={{ style: { borderRadius: '12px', fontSize: '14px' } }} />
    </AuthProvider>
  </BrowserRouter>
);
