import App from '@/App';
import PublicLayout from './PublicLayout';
import ProtectedLayout from './ProtectedLayout';
import ErrorPage from '@/components/pages/ErrorPage/Errorpage';
import Login from '@/components/pages/Login/Login';
import Register from '@/components/pages/Register/Register';
import Home from '@/components/pages/Home/Home';
import CreatePost from '@/components/pages/CreatePost/CreatePost';
import EditPost from '@/components/pages/EditPost/EditPost';
import UserProfile from '@/components/pages/UserProfile/UserProfile';
import Notifications from '@/components/pages/Notifications/Notifications';
import UserIndex from '@/components/pages/UserIndex/UserIndex';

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
            element: <Home />,
          },
          {
            path: 'posts/new',
            element: <CreatePost />,
          },
          {
            path: 'posts/:postId/edit',
            element: <EditPost />,
          },
          {
            path: 'users/:userId',
            element: <UserProfile />,
          },
          {
            path: 'notifications',
            element: <Notifications />,
          },
          {
            path: 'user-index',
            element: <UserIndex />,
          },
        ],
      },
    ],
  },
];

export default routes;
