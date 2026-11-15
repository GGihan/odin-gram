import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { createBrowserRouter, RouterProvider } from 'react-router';
import routes from './routes/routes.tsx';
import AuthProvider from './hooks/AuthProivder.tsx';
import { Toaster } from 'react-hot-toast';
import { toastConfig } from './config/toastConfig.ts';
import { SWRConfig } from 'swr';
import { apiClient } from './config/api.ts';
import { mergeViewerContext } from './hooks/useViewerContext.ts';

const router = createBrowserRouter(routes);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <SWRConfig
        value={{
          // fetcher: apiClient,
          onSuccess: (data) => mergeViewerContext(data?.context),
        }}
      >
        <RouterProvider router={router} />
        <Toaster {...toastConfig} />
      </SWRConfig>
    </AuthProvider>
  </StrictMode>,
);
