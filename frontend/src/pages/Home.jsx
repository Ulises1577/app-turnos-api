import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useApi from '../services/useApi';
import localBlackFadeImg from '../assets/local_black_fade.svg';
import logoBlackFadeImg from '../assets/logo.svg';
import cortePeloImg from '../assets/corte_pelo.svg';
import corteBarbaImg from '../assets/corte_barba.svg';
import corteBarbaPeloImg from '../assets/corte_barba_pelo.svg';
import corteInfantilImg from '../assets/corte_infantil.svg';
import interiorLocalImg from '../assets/local_interior_black_fade.svg';

const defaultServices = [
    { _id: '1', name: 'Corte de Pelo', price: 7000, durationMinutes: 40, image: cortePeloImg, description: 'Corte tradicional o degradé con máquina y tijera.' },
    { _id: '2', name: 'Corte + Barba', price: 10000, durationMinutes: 60, image: corteBarbaPeloImg, description: 'Servicio combo completo con perfilado y toalla caliente.' },
    { _id: '3', name: 'Perfilado de Barba', price: 5000, durationMinutes: 30, image: corteBarbaImg, description: 'Delineado con navaja, toalla caliente y bálsamo hidratante.' },
    { _id: '4', name: 'Corte Infantil', price: 6000, durationMinutes: 35, image: corteInfantilImg, description: 'Atención personalizada y paciente para menores de 12 años.' }
];

const defaultBarbers = [
    { _id: 'b1', displayName: 'Matías Fade', username: 'barbero_matias', specialties: ['Degradé / Fade', 'Barba'] },
    { _id: 'b2', displayName: 'Lucas Estilista', username: 'barbero_lucas', specialties: ['Tijera', 'Perfilado'] },
    { _id: 'b3', displayName: 'Javier Barber', username: 'barbero_javier', specialties: ['Corte Clásico', 'Afeitado'] }
];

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

    function handleNavClick(sectionId) {
        setActiveSection(sectionId);
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    }

    return (
        <div className="landing-page">
            {/* ========================================================= */}
            {/* 1. NAVBAR FIJA QUE SIGUE AL USUARIO (STICKY)              */}
            {/* ========================================================= */}
            <nav className="sticky-landing-nav">
                <div
                    className="landing-nav-logo"
                    onClick={() => handleNavClick('inicio')}
                >       {/*Luefp revisar para que el estilo no quede en linea*/}
                    <img src={logoBlackFadeImg} alt="Logo Black Fade" style={{ height: '60px', marginRight: '10px' }} />  {/* Logo de la barbería */}
                </div>

                <div className="landing-nav-links">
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

                <div className="landing-nav-actions">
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
            {/* 2. SECCIÓN INICIO / HERO                                  */}
            {/* ========================================================= */}
            <section id="inicio" className="hero-section">
                <div className="hero-container">
                    <div>
                        <div className="hero-title-group">
                            <div className="hero-title">BLACK</div>
                            <div className="hero-title">FADE</div>
                        </div>

                        <div className="hero-subtitle-block">
                            <div className="hero-subtitle-title">
                                Reserva tu turno
                            </div>
                            <p className="hero-subtitle-text">
                                Precisión artesanal y cuidado de barba. Agenda tu cita en pocos clics.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="cta-reserve-btn"
                            onClick={() => navigate('/login')}
                        >
                            Reservar ahora
                        </button>
                    </div>

                    <div className="hero-image-wrapper">
                        <img
                            src={localBlackFadeImg}
                            alt="Local Black Fade Barbería"
                            className="hero-image"
                        />
                    </div>
                </div>
            </section>

            {/* Contenedor central para Servicios y Sobre Nosotros */}
            <div className="landing-main-content">

                {/* ========================================================= */}
                {/* 3. SECCIÓN SERVICIOS                                      */}
                {/* ========================================================= */}
                <section id="servicios" className="landing-section">
                    <div className="section-header">
                        <h2 className="section-title">Nuestros Servicios</h2>
                        <p className="section-subtitle">
                            Conoce cada una de las experiencias que tenemos preparadas para ti.
                        </p>
                    </div>

                    <div className="services-grid">
                        {services.map(service => (
                            <div key={service._id} className="service-card">
                                <div className="image-placeholder service-card-image">
                                    <img
                                        src={service.image || localBlackFadeImg}
                                        alt={service.name}
                                        className="service-card-image"
                                    />
                                </div>

                                <div>
                                    <h3 className="service-card-title">
                                        {service.name}
                                    </h3>
                                    <p className="service-card-desc">
                                        {service.description || 'Experiencia completa de corte y cuidado personal.'}
                                    </p>
                                </div>

                                <div className="service-card-footer">
                                    <span className="service-card-price">
                                        ${service.price}
                                    </span>
                                    <span className="service-card-duration">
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
                <section id="nosotros" className="landing-section landing-section--about">
                    <div className="section-header">
                        <h2 className="section-title">Sobre Nosotros</h2>
                        <p className="section-subtitle">
                            Pasión, dedicación y cultura de barbería tradicional.
                        </p>
                    </div>

                    <div className="about-grid">
                        <div>
                            <h3 className="about-title">Nuestra Trayectoria</h3>
                            <p className="about-text">
                                Fundada con el propósito de recuperar la calidez y el detalle del barbero clásico, <strong>Black Fade</strong> combina técnicas tradicionales a navaja con las tendencias y cortes degradé más vanguardistas.
                            </p>
                            <p className="about-text">
                                Nuestro espacio está diseñado para que cada visita sea un momento de desconexión, buen ambiente y precisión milimétrica en cada servicio.
                            </p>
                        </div>

                        <div className="image-placeholder about-image-placeholder">
                            <img 
                                src={interiorLocalImg}
                                alt="Interior del local Black Fade"
                                className="about-image"/>
                        </div>
                    </div>

                    <div className="team-section">
                        <h3 className="team-title">Equipo de Trabajo</h3>

                        <div className="team-grid">
                            {barbers.map(barber => {
                                const initial = (barber.displayName || barber.username).charAt(0).toUpperCase();
                                return (
                                    <div key={barber._id} className="team-card">
                                        <div className="team-avatar-placeholder">
                                            {initial}
                                        </div>

                                        <div className="team-member-name">
                                            {barber.displayName || barber.username}
                                        </div>

                                        <div className="team-member-specialties">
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
            {/* 5. FOOTER OSCURO ENRIQUECIDO                              */}
            {/* ========================================================= */}
            <footer className="landing-footer">
                <div className="footer-grid">
                    <div>
                        <div className="footer-brand">Black Fade</div>
                        <p className="footer-description">
                            Barbería clásica y estilismo masculino contemporáneo. Cortes tradicionales, degradés de alta precisión y cuidado de barba artesanal.
                        </p>
                    </div>

                    <div>
                        <div className="footer-col-title">Navegación</div>
                        <div className="footer-links">
                            <span
                                className="footer-link"
                                onClick={() => handleNavClick('inicio')}
                            >
                                Inicio
                            </span>
                            <span
                                className="footer-link"
                                onClick={() => handleNavClick('servicios')}
                            >
                                Servicios
                            </span>
                            <span
                                className="footer-link"
                                onClick={() => handleNavClick('nosotros')}
                            >
                                Sobre nosotros
                            </span>
                            <span
                                className="footer-link"
                                onClick={() => navigate('/login')}
                            >
                                Iniciar Sesión / Turnos
                            </span>
                        </div>
                    </div>

                    <div>
                        <div className="footer-col-title">Nuestro Local</div>
                        <div className="footer-info">
                            <div>
                                <strong className="footer-info-label">Ubicación:</strong><br />
                                Av. Corrientes 1450, Ciudad Autónoma de Buenos Aires
                            </div>
                            <div>
                                <strong className="footer-info-label">Horarios:</strong><br />
                                Martes a Sábado: 10:00 a 20:00 hs
                            </div>
                            <div>
                                <strong className="footer-info-label">Teléfono:</strong><br />
                                +54 9 11 4567-8901
                            </div>
                        </div>
                    </div>
                </div>

                <div className="footer-bottom">
                    © 2026 Black Fade - Todos los derechos reservados.
                </div>
            </footer>
        </div>
    );
}