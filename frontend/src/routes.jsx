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
        // 1. Landing Page pública de Black Fade a pantalla completa
        path: '/',
        element: <Home />,
    },
    {
        // 2. Pantalla de acceso a pantalla completa
        path: '/login',
        element: <Login />,
    },
    {
        // 3. Sistema interno y panel de gestión envuelto en MainLayout
        element: (
            <MainLayout>
                <Outlet />
            </MainLayout>
        ),
        children: [
            {
                path: '/turnos',
                element: <Turnos />,
            },
            {
                path: '/servicios',
                element: <Services />,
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