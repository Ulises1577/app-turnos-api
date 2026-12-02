import { NavLink } from 'react-router-dom';

export default function MenuItem({ to, end = false, children }) {
    return (
        <NavLink
            to={to}
            end={end}
            className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap border transition-colors ${
                    isActive
                        ? 'bg-autumn/15 text-smoke border-autumn/50'
                        : 'bg-transparent text-muted hover:text-smoke hover:bg-onyx/70 border-transparent'
                }`
            }
        >
            {children}
        </NavLink>
    );
}