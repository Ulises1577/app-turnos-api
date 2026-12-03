import { Navigate, Outlet } from 'react-router-dom';
import useApi from '../services/useApi';

export default function ProtectedRoute({
    allowedRoles,
    redirectTo = '/',
    children,
}) {
    const { authorization, currentUser } = useApi();

    if (!authorization || !currentUser) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
        return <Navigate to={redirectTo} replace />;
    }

    return children ? children : <Outlet />;
}
