import App from '@/App';
import PublicLayout from './PublicLayout';
import ProtectedLayout from './ProtectedLayout';
import ErrorPage from '@/components/pages/ErrorPage/Errorpage';
import Login from '@/components/pages/Login/Login';
import Register from '@/components/pages/Register/Register';
import { Navigate } from 'react-router';
import Home from '@/components/pages/Home/Home';

const routes = [
  {
    element: <PublicLayout />,
    errorElement: <ErrorPage />,
    children: [
      { path: '/login', element: <Login /> },
      { path: '/register', element: <Register /> },
    ],
  },
  {
    element: <ProtectedLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: '/',
        element: <App />,
        children: [
          {
            index: true,
            element: <Navigate to="/home" replace />,
          },
          {
            path: 'home',
            element: <Home />,
          },
          //   {
          //     path: 'chats/new',
          //     element: <NewChat />,
          //     handle: { hideMobileNav: true },
          //   },
          //   {
          //     path: 'friends',
          //     element: <FriendsList />,
          //   },
          //   {
          //     path: 'friends/new',
          //     element: <AddFriend />,
          //     handle: { hideMobileNav: true },
          //   },
          //   {
          //     path: 'friends/requests',
          //     element: <FriendRequests />,
          //     handle: { hideMobileNav: true },
          //   },
          //   {
          //     path: 'profile',
          //     element: <Profile />,
          //   },
        ],
      },
    ],
  },
];

export default routes;
