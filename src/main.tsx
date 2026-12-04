import './style/main.css'
import { createRoot } from 'react-dom/client'
import { ToastProvider } from "./context/Toast.tsx";
import { PageProvider } from './context/PageContext.tsx';
import LoginPage from './Pages/PageAuth.tsx';
import { AuthProvider } from './context/AuthContext.tsx';

createRoot(document.getElementById('root')!).render(
  <>
    <PageProvider>
      <ToastProvider>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </ToastProvider>
    </PageProvider>
  </>
)
