import { Link } from 'react-router-dom';

export default function MenuItem({ to, children }) {
    return (
        <Link 
            to={to} 
            style={{ 
                display: 'block',
                textDecoration: 'none', 
                color: '#ffffff',
                fontWeight: 'bold',
                fontSize: '0.95rem'
            }}
        >
            {children}
        </Link>
    );
}