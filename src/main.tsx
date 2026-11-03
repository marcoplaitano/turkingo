import './style/main.css'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { ToastProvider } from "./Elements/Toast";
import { PageProvider } from './Elements/PageContext.tsx';

createRoot(document.getElementById('root')!).render(
  <>
    <PageProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </PageProvider>
  </>
)
