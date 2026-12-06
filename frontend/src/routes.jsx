import Home from './pages/Home';
import About from './pages/About';
import MainLayout from './layouts/MainLayout';
import { Outlet } from 'react-router-dom';
import NotFound from './pages/NotFound';
import Login from './pages/Login';
import Register from './pages/Register';
import Catalog from './pages/Catalog';
import Users from './pages/Users';
import Turnos from './pages/Turnos';
import Services from './pages/Services';
import InventoryManager from './pages/InventoryManager';
import ProtectedRoute from './components/ProtectedRoute';

const routes = [
    {
        // 1. Landing Page pública de Black Fade a pantalla completa
        path: '/',
        element: <Home />,
    },
    {
        // 2. Catálogo público de herramientas
        path: '/catalogo',
        element: <Catalog />,
    },
    {
        // 3. Pantallas de acceso y registro público a pantalla completa
        path: '/login',
        element: <Login />,
    },
    {
        path: '/register',
        element: <Register />,
    },
    {
        // 4. Sistema interno y panel de gestión envuelto en MainLayout
        element: (
            <MainLayout>
                <Outlet />
            </MainLayout>
        ),
        children: [
            {
                path: '/turnos',
                element: (
                    <ProtectedRoute redirectTo="/login">
                        <Turnos />
                    </ProtectedRoute>
                ),
            },
            {
                path: '/servicios',
                element: (
                    <ProtectedRoute>
                        <Services />
                    </ProtectedRoute>
                ),
            },
            {
                path: '/inventario',
                element: (
                    <ProtectedRoute allowedRoles={['admin']} redirectTo="/turnos">
                        <InventoryManager />
                    </ProtectedRoute>
                ),
            },
            {
                path: '/users',
                element: (
                    <ProtectedRoute allowedRoles={['admin']} redirectTo="/turnos">
                        <Users />
                    </ProtectedRoute>
                ),
            },
            {
                path: '/about',
                element: <About />,
            },
        ],
    },
    {
        // 5. Captura global 404 fuera de layouts restringidos
        path: '*',
        element: <NotFound />,
    },
];

export default routes;