import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useApi from '../services/useApi';

export default function Home() {
    const navigate = useNavigate();
    const { getJson } = useApi();

    const [activeSection, setActiveSection] = useState('inicio');
    const [services, setServices] = useState([]);
    const [barbers, setBarbers] = useState([]);

    // Cargar servicios y barberos desde la API (con fallbacks por si la API no está iniciada)
    useEffect(() => {
        getJson('/services')
            .then(data => {
                if (data && data.length > 0) setServices(data);
                else setServices(defaultServices);
            })
            .catch(() => setServices(defaultServices));

        getJson('/users/barbers')
            .then(data => {
                if (data && data.length > 0) setBarbers(data);
                else setBarbers(defaultBarbers);
            })
            .catch(() => setBarbers(defaultBarbers));
    }, [getJson]);

    // Servicios por defecto
    const defaultServices = [
        { _id: '1', name: 'Corte de Pelo', price: 7000, durationMinutes: 40, description: 'Corte tradicional o degradé con máquina y tijera.' },
        { _id: '2', name: 'Corte + Barba', price: 10000, durationMinutes: 60, description: 'Servicio combo completo con perfilado y toalla caliente.' },
        { _id: '3', name: 'Perfilado de Barba', price: 5000, durationMinutes: 30, description: 'Delineado con navaja, toalla caliente y bálsamo hidratante.' },
        { _id: '4', name: 'Corte Infantil', price: 6000, durationMinutes: 35, description: 'Atención personalizada y paciente para menores de 12 años.' }
    ];

    // Barberos por defecto
    const defaultBarbers = [
        { _id: 'b1', displayName: 'Matías Fade', username: 'barbero_matias', specialties: ['Degradé / Fade', 'Barba'] },
        { _id: 'b2', displayName: 'Lucas Estilista', username: 'barbero_lucas', specialties: ['Tijera', 'Perfilado'] },
        { _id: 'b3', displayName: 'Javier Barber', username: 'barbero_javier', specialties: ['Corte Clásico', 'Afeitado'] }
    ];

    function handleNavClick(sectionId) {
        setActiveSection(sectionId);
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    }

    return (
        <div style={{ backgroundColor: '#F0F1D9', minHeight: '100vh', color: '#2C2A21' }}>
            {/* ========================================================= */}
            {/* 1. NAVBAR FIJA QUE SIGUE AL USUARIO (STICKY)              */}
            {/* ========================================================= */}
            <nav 
                className="sticky-landing-nav"
                style={{
                    width: '100%',
                    padding: '16px 40px',
                    display: 'grid',
                    gridTemplateColumns: '1fr auto 1fr',
                    alignItems: 'center',
                    boxSizing: 'border-box'
                }}
            >
                {/* 1.1 Izquierda: Logo "BLACK FADE" */}
                <div 
                    style={{ 
                        fontSize: '1.4rem', 
                        fontWeight: '800', 
                        letterSpacing: '1.5px',
                        textTransform: 'uppercase',
                        color: '#2C2A21',
                        cursor: 'pointer',
                        justifySelf: 'start'
                    }}
                    onClick={() => handleNavClick('inicio')}
                >
                    Black Fade
                </div>

                {/* 1.2 Centro: Opciones o links centrados con subrayado animado */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '35px', justifySelf: 'center' }}>
                    <span 
                        className={`landing-nav-link ${activeSection === 'inicio' ? 'active' : ''}`}
                        onClick={() => handleNavClick('inicio')}
                    >
                        Inicio
                    </span>

                    <span 
                        className={`landing-nav-link ${activeSection === 'servicios' ? 'active' : ''}`}
                        onClick={() => handleNavClick('servicios')}
                    >
                        Servicios
                    </span>

                    <span 
                        className={`landing-nav-link ${activeSection === 'nosotros' ? 'active' : ''}`}
                        onClick={() => handleNavClick('nosotros')}
                    >
                        Sobre nosotros
                    </span>
                </div>

                {/* 1.3 Derecha: Botón Ingresar con animación de hover y escala */}
                <div style={{ justifySelf: 'end' }}>
                    <button
                        type="button"
                        className="navbar-login-btn"
                        onClick={() => navigate('/login')}
                    >
                        Ingresar
                    </button>
                </div>
            </nav>

            {/* ========================================================= */}
            {/* 2. SECCIÓN INICIO / HERO (OCUPA LA PANTALLA COMPLETA - Z) */}
            {/* ========================================================= */}
            <section 
                id="inicio" 
                style={{ 
                    minHeight: 'calc(100vh - 75px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '40px 40px',
                    boxSizing: 'border-box'
                }}
            >
                <div 
                    style={{ 
                        width: '100%', 
                        maxWidth: '1100px', 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', 
                        gap: '50px',
                        alignItems: 'center'
                    }}
                >
                    {/* Lado Izquierdo: BLACK FADE gigante apilado + Reserva tu turno + Botón animado */}
                    <div>
                        <div 
                            style={{ 
                                lineHeight: '0.92', 
                                marginBottom: '25px',
                                textTransform: 'uppercase'
                            }}
                        >
                            <div 
                                style={{ 
                                    fontSize: 'clamp(4.2rem, 7.5vw, 6.8rem)', 
                                    fontWeight: '900', 
                                    letterSpacing: '-2px',
                                    color: '#2C2A21'
                                }}
                            >
                                BLACK
                            </div>
                            <div 
                                style={{ 
                                    fontSize: 'clamp(4.2rem, 7.5vw, 6.8rem)', 
                                    fontWeight: '900', 
                                    letterSpacing: '-2px',
                                    color: '#2C2A21'
                                }}
                            >
                                FADE
                            </div>
                        </div>

                        {/* Texto: Reserva tu turno */}
                        <div style={{ marginBottom: '20px' }}>
                            <div 
                                style={{ 
                                    fontSize: '1.4rem', 
                                    fontWeight: '800', 
                                    color: '#2C2A21',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px',
                                    lineHeight: '1.2'
                                }}
                            >
                                Reserva tu turno
                            </div>
                            <p 
                                style={{ 
                                    fontSize: '1rem', 
                                    color: '#837D63', 
                                    margin: '6px 0 0 0',
                                    lineHeight: '1.5'
                                }}
                            >
                                Precisión artesanal y cuidado de barba. Agenda tu cita en pocos clics.
                            </p>
                        </div>

                        {/* Botón que crece en escala al pasar el cursor (hover) */}
                        <button
                            type="button"
                            className="cta-reserve-btn"
                            onClick={() => navigate('/login')}
                        >
                            Reservar ahora ➔
                        </button>
                    </div>

                    {/* Lado Derecho: Recorte donde debería ir la imagen */}
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <div 
                            className="image-placeholder"
                            style={{ 
                                width: '100%', 
                                maxWidth: '480px', 
                                height: '420px',
                                borderRadius: '12px'
                            }}
                        >
                            [ Imagen principal del corte o salón ]
                        </div>
                    </div>
                </div>
            </section>

            {/* Contenedor central para Servicios y Sobre Nosotros */}
            <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 20px' }}>

                {/* ========================================================= */}
                {/* 3. SECCIÓN SERVICIOS (SIN EMOJI DE TIEMPO)                */}
                {/* ========================================================= */}
                <section id="servicios" style={{ marginBottom: '90px', paddingTop: '60px' }}>
                    <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                        <h2 
                            style={{ 
                                fontSize: '2.4rem', 
                                fontWeight: '800',
                                margin: '0 0 8px 0', 
                                color: '#2C2A21',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px'
                            }}
                        >
                            Nuestros Servicios
                        </h2>
                        <p style={{ color: '#837D63', margin: 0, fontSize: '1.05rem' }}>
                            Conoce cada una de las experiencias que tenemos preparadas para ti.
                        </p>
                    </div>

                    {/* Grid de Cards de Servicios con hover dinámico */}
                    <div 
                        style={{ 
                            display: 'grid', 
                            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
                            gap: '24px' 
                        }}
                    >
                        {services.map(service => (
                            <div key={service._id} className="service-card">
                                {/* Espacio para imagen de la card vacía */}
                                <div 
                                    className="image-placeholder"
                                    style={{ 
                                        height: '140px', 
                                        marginBottom: '18px',
                                        fontSize: '0.85rem'
                                    }}
                                >
                                    [ Imagen Servicio ]
                                </div>

                                <div>
                                    <h3 
                                        style={{ 
                                            margin: '0 0 8px 0', 
                                            fontSize: '1.3rem', 
                                            color: '#2C2A21',
                                            fontWeight: '700'
                                        }}
                                    >
                                        {service.name}
                                    </h3>
                                    <p 
                                        style={{ 
                                            color: '#837D63', 
                                            fontSize: '0.9rem', 
                                            lineHeight: '1.5',
                                            margin: '0 0 16px 0'
                                        }}
                                    >
                                        {service.description || 'Experiencia completa de corte y cuidado personal.'}
                                    </p>
                                </div>

                                <div 
                                    style={{ 
                                        display: 'flex', 
                                        justifyContent: 'space-between', 
                                        alignItems: 'baseline',
                                        borderTop: '1px solid #837D63',
                                        paddingTop: '12px',
                                        marginTop: 'auto'
                                    }}
                                >
                                    <span style={{ fontSize: '1.3rem', fontWeight: '900', color: '#2C2A21' }}>
                                        ${service.price}
                                    </span>
                                    {/* Sin emoji de tiempo */}
                                    <span style={{ fontSize: '0.85rem', color: '#837D63', fontWeight: '700' }}>
                                        {service.durationMinutes || 45} min
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ========================================================= */}
                {/* 4. SECCIÓN SOBRE NOSOTROS Y EQUIPO DE TRABAJO             */}
                {/* ========================================================= */}
                <section id="nosotros" style={{ marginBottom: '80px', paddingTop: '60px' }}>
                    <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                        <h2 
                            style={{ 
                                fontSize: '2.4rem', 
                                fontWeight: '800',
                                margin: '0 0 8px 0', 
                                color: '#2C2A21',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px'
                            }}
                        >
                            Sobre Nosotros
                        </h2>
                        <p style={{ color: '#837D63', margin: 0, fontSize: '1.05rem' }}>
                            Pasión, dedicación y cultura de barbería tradicional.
                        </p>
                    </div>

                    {/* Información del local + Imagen del local vacía */}
                    <div 
                        style={{ 
                            display: 'grid', 
                            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', 
                            gap: '35px',
                            alignItems: 'center',
                            marginBottom: '60px'
                        }}
                    >
                        <div>
                            <h3 style={{ fontSize: '1.6rem', fontWeight: '800', margin: '0 0 14px 0', color: '#2C2A21' }}>
                                Nuestra Trayectoria
                            </h3>
                            <p style={{ color: '#837D63', lineHeight: '1.7', fontSize: '1rem', margin: '0 0 14px 0' }}>
                                Fundada con el propósito de recuperar la calidez y el detalle del barbero clásico, <strong>Black Fade</strong> combina técnicas tradicionales a navaja con las tendencias y cortes degradé más vanguardistas.
                            </p>
                            <p style={{ color: '#837D63', lineHeight: '1.7', fontSize: '1rem', margin: 0 }}>
                                Nuestro espacio está diseñado para que cada visita sea un momento de desconexión, buen ambiente y precisión milimétrica en cada servicio.
                            </p>
                        </div>

                        {/* Imagen del local vacía */}
                        <div 
                            className="image-placeholder"
                            style={{ 
                                width: '100%', 
                                height: '280px',
                                borderRadius: '10px'
                            }}
                        >
                            [ Imagen del local ]
                        </div>
                    </div>

                    {/* Equipo de Trabajo con Circulitos */}
                    <div style={{ marginTop: '50px', textAlign: 'center' }}>
                        <h3 
                            style={{ 
                                fontSize: '1.8rem', 
                                fontWeight: '800',
                                margin: '0 0 28px 0', 
                                color: '#2C2A21',
                                textTransform: 'uppercase'
                            }}
                        >
                            Equipo de Trabajo
                        </h3>

                        <div 
                            style={{ 
                                display: 'flex', 
                                justifyContent: 'center', 
                                gap: '40px', 
                                flexWrap: 'wrap' 
                            }}
                        >
                            {barbers.map(barber => {
                                const initial = (barber.displayName || barber.username).charAt(0).toUpperCase();
                                return (
                                    <div key={barber._id} style={{ textAlign: 'center', width: '150px' }}>
                                        {/* Circulito con inicial / imagen */}
                                        <div className="team-avatar-placeholder">
                                            {initial}
                                        </div>

                                        {/* Nombre del barbero */}
                                        <div 
                                            style={{ 
                                                fontWeight: '800', 
                                                fontSize: '1rem', 
                                                color: '#2C2A21',
                                                marginBottom: '4px'
                                            }}
                                        >
                                            {barber.displayName || barber.username}
                                        </div>

                                        {/* Especialidades */}
                                        <div style={{ fontSize: '0.8rem', color: '#837D63', fontWeight: '600' }}>
                                            {barber.specialties && barber.specialties.length > 0 
                                                ? barber.specialties.slice(0, 2).join(' • ')
                                                : 'Barbero Profesional'}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>
            </div>

            {/* ========================================================= */}
            {/* 5. FOOTER OSCURO ENRIQUECIDO (3 COLUMNAS + DERECHOS)       */}
            {/* ========================================================= */}
            <footer 
                style={{ 
                    backgroundColor: '#1e1d17', 
                    color: '#F0F1D9',
                    borderTop: '2px solid #837D63',
                    padding: '50px 40px 24px 40px',
                    boxSizing: 'border-box'
                }}
            >
                <div 
                    style={{ 
                        maxWidth: '1100px', 
                        margin: '0 auto', 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', 
                        gap: '40px',
                        marginBottom: '40px'
                    }}
                >
                    {/* Columna 1: Black Fade + descripción súper corta */}
                    <div>
                        <div 
                            style={{ 
                                fontSize: '1.5rem', 
                                fontWeight: '900', 
                                letterSpacing: '1px', 
                                textTransform: 'uppercase',
                                marginBottom: '14px',
                                color: '#F0F1D9'
                            }}
                        >
                            Black Fade
                        </div>
                        <p 
                            style={{ 
                                color: '#a8a287', 
                                fontSize: '0.9rem', 
                                lineHeight: '1.7', 
                                margin: 0 
                            }}
                        >
                            Barbería clásica y estilismo masculino contemporáneo. Cortes tradicionales, degradés de alta precisión y cuidado de barba artesanal.
                        </p>
                    </div>

                    {/* Columna 2: Navegación (Links con hover) */}
                    <div>
                        <div 
                            style={{ 
                                fontSize: '1.1rem', 
                                fontWeight: '800', 
                                textTransform: 'uppercase', 
                                letterSpacing: '0.5px',
                                marginBottom: '14px',
                                color: '#F0F1D9'
                            }}
                        >
                            Navegación
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <span 
                                onClick={() => handleNavClick('inicio')}
                                style={{ color: '#a8a287', cursor: 'pointer', fontSize: '0.95rem', transition: 'color 0.2s ease' }}
                                onMouseEnter={(e) => e.currentTarget.style.color = '#F0F1D9'}
                                onMouseLeave={(e) => e.currentTarget.style.color = '#a8a287'}
                            >
                                ➔ Inicio
                            </span>
                            <span 
                                onClick={() => handleNavClick('servicios')}
                                style={{ color: '#a8a287', cursor: 'pointer', fontSize: '0.95rem', transition: 'color 0.2s ease' }}
                                onMouseEnter={(e) => e.currentTarget.style.color = '#F0F1D9'}
                                onMouseLeave={(e) => e.currentTarget.style.color = '#a8a287'}
                            >
                                ➔ Servicios
                            </span>
                            <span 
                                onClick={() => handleNavClick('nosotros')}
                                style={{ color: '#a8a287', cursor: 'pointer', fontSize: '0.95rem', transition: 'color 0.2s ease' }}
                                onMouseEnter={(e) => e.currentTarget.style.color = '#F0F1D9'}
                                onMouseLeave={(e) => e.currentTarget.style.color = '#a8a287'}
                            >
                                ➔ Sobre nosotros
                            </span>
                            <span 
                                onClick={() => navigate('/login')}
                                style={{ color: '#a8a287', cursor: 'pointer', fontSize: '0.95rem', transition: 'color 0.2s ease' }}
                                onMouseEnter={(e) => e.currentTarget.style.color = '#F0F1D9'}
                                onMouseLeave={(e) => e.currentTarget.style.color = '#a8a287'}
                            >
                                ➔ Iniciar Sesión / Turnos
                            </span>
                        </div>
                    </div>

                    {/* Columna 3: Nuestro Local (Ubicación, Horarios y Teléfono falsos) */}
                    <div>
                        <div 
                            style={{ 
                                fontSize: '1.1rem', 
                                fontWeight: '800', 
                                textTransform: 'uppercase', 
                                letterSpacing: '0.5px',
                                marginBottom: '14px',
                                color: '#F0F1D9'
                            }}
                        >
                            Nuestro Local
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.95rem', color: '#a8a287', lineHeight: '1.5' }}>
                            <div>
                                <strong style={{ color: '#F0F1D9' }}>Ubicación:</strong><br />
                                Av. Corrientes 1450, Ciudad Autónoma de Buenos Aires
                            </div>
                            <div>
                                <strong style={{ color: '#F0F1D9' }}>Horarios:</strong><br />
                                Martes a Sábado: 10:00 a 20:00 hs
                            </div>
                            <div>
                                <strong style={{ color: '#F0F1D9' }}>Teléfono:</strong><br />
                                +54 9 11 4567-8901
                            </div>
                        </div>
                    </div>
                </div>

                {/* Barra final de Derechos Reservados */}
                <div 
                    style={{ 
                        maxWidth: '1100px', 
                        margin: '0 auto', 
                        borderTop: '1px solid #3d3a2e', 
                        paddingTop: '20px', 
                        textAlign: 'center', 
                        color: '#837D63',
                        fontSize: '0.85rem'
                    }}
                >
                    © 2026 Black Fade - Todos los derechos reservados.
                </div>
            </footer>
        </div>
    );
}