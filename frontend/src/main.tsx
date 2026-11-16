import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { createBrowserRouter, RouterProvider } from 'react-router';
import routes from './routes/routes.tsx';
import AuthProvider from './hooks/AuthProivder.tsx';
import { Toaster } from 'react-hot-toast';
import { toastConfig } from './config/toastConfig.ts';

const router = createBrowserRouter(routes);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
      <Toaster {...toastConfig} />
    </AuthProvider>
  </StrictMode>,
);
