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
          // {
          //   path: 'home',
          //   element: <Home />,
          // },
          {
            path: 'posts/new',
            element: <CreatePost />,
          },
          {
            path: '/posts/:postId/edit',
            element: <EditPost />,
          },
          {
            path: '/users/:userId',
            element: <UserProfile />,
          },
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
