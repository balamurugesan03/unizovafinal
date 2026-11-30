import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from 'react-router-dom';
import { AuthProvider, ConfirmProvider, ToastProvider, useAuth } from './lib/app';
import Layout, { Spinner } from './components/Layout';
import { ContentEditor, CollectionEditor } from './pages/Editors';
import CollectionList from './pages/CollectionList';
import { Messages, Subscribers } from './pages/Inbox';
import Media from './pages/Media';
import { Account, Dashboard, Login } from './pages/Misc';
import NotFound from './pages/NotFound';
import './styles.css';

function RequireAuth() {
  const { user, ready } = useAuth();
  if (!ready) return <Spinner />;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <Layout />,
        children: [
          { index: true, element: <Dashboard /> },
          { path: 'content/:name', element: <ContentEditor /> },
          { path: 'collections/:name', element: <CollectionList /> },
          { path: 'collections/:name/:id', element: <CollectionEditor /> },
          { path: 'messages', element: <Messages /> },
          { path: 'subscribers', element: <Subscribers /> },
          { path: 'media', element: <Media /> },
          { path: 'account', element: <Account /> },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
], { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' });

createRoot(document.getElementById('root')).render(
  <AuthProvider>
    <ToastProvider>
      <ConfirmProvider>
        <RouterProvider router={router} />
      </ConfirmProvider>
    </ToastProvider>
  </AuthProvider>
);
