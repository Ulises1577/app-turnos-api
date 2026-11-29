import Home from './pages/Home';
import About from './pages/About';
import MainLayout from './layouts/MainLayout';
import { Outlet } from 'react-router-dom';
import NotFound from './pages/NotFound';
import Login from './pages/Login';
import Users from './pages/Users';
import Turnos from './pages/Turnos';
import Services from './pages/Services';

const routes = [
    {
        path: '/',
        element: (
            <MainLayout>
                <Outlet />
            </MainLayout>
        ),
        children: [
            {
                path: '/',
                element: <Home />,
            },
            {
                path: '/turnos',
                element: <Turnos />,
            },
            {
                path: '/servicios',
                element: <Services />,
            },
            {
                path: '/login',
                element: <Login />,
            },
            {
                path: '/users',
                element: <Users />,
            },
            {
                path: '/about',
                element: <About />,
            },
            {
                path: '*',
                element: <NotFound />,
            },
        ],
    },
];

export default routes;