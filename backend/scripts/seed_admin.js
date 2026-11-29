import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import config from '../config.js';
import UserModel from '../mongo_models/user_model.js';
import ServiceModel from '../mongo_models/service_mongo.js';
import AppointmentModel from '../mongo_models/appointment_mongo.js';

async function seedDatabase() {
    try {
        console.log('Conectando a la base de datos...');
        await mongoose.connect(config.dbConnection);
        console.log('Conexión establecida.');

        // 1. Usuarios Iniciales (Admin, Barberos, Cliente)
        const defaultUsers = [
            {
                username: 'uliadmin',
                displayName: 'Ulises Admin',
                email: 'admin@barberia.com',
                phone: '+5491111111111',
                passwordPlain: 'admin',
                role: 'admin',
                specialties: []
            },
            {
                username: 'barbero_matias',
                displayName: 'Matías Fade',
                email: 'matias@barberia.com',
                phone: '+5491122334455',
                passwordPlain: 'barbero123',
                role: 'barber',
                specialties: ['Degradé / Fade', 'Diseño de Barba', 'Corte Clásico']
            },
            {
                username: 'barbero_lucas',
                displayName: 'Lucas Estilista',
                email: 'lucas@barberia.com',
                phone: '+5491133445566',
                passwordPlain: 'barbero123',
                role: 'barber',
                specialties: ['Corte con Tijera', 'Perfilado', 'Coloración']
            },
            {
                username: 'cliente_carlos',
                displayName: 'Carlos Gómez',
                email: 'carlos@correo.com',
                phone: '+5491199887766',
                passwordPlain: 'cliente123',
                role: 'client',
                specialties: []
            }
        ];

        console.log('\n--- Sembrando Usuarios ---');
        for (const user of defaultUsers) {
            const exists = await UserModel.findOne({ username: user.username });
            if (exists) {
                console.log(`Usuario '${user.username}' (${user.role}) ya existe.`);
            } else {
                const hashedPassword = await bcrypt.hash(user.passwordPlain, 10);
                await UserModel.create({
                    username: user.username,
                    displayName: user.displayName,
                    email: user.email,
                    phone: user.phone,
                    password: hashedPassword,
                    role: user.role,
                    specialties: user.specialties
                });
                console.log(`✓ Usuario '${user.username}' creado exitosamente (Rol: ${user.role}, Pass: '${user.passwordPlain}')`);
            }
        }

        // 2. Catálogo de Servicios Iniciales
        const defaultServices = [
            {
                name: 'Corte de Pelo',
                description: 'Corte tradicional o degradé con máquina y tijera, incluye lavado rápido y peinado.',
                price: 7000,
                durationMinutes: 40,
                isActive: true
            },
            {
                name: 'Corte + Barba',
                description: 'Servicio combo completo de corte a elección y perfilado de barba con toalla caliente.',
                price: 10000,
                durationMinutes: 60,
                isActive: true
            },
            {
                name: 'Perfilado de Barba',
                description: 'Afeitado tradicional, delineado con navaja, toalla caliente y bálsamo hidratante.',
                price: 5000,
                durationMinutes: 30,
                isActive: true
            },
            {
                name: 'Corte Infantil',
                description: 'Corte especial para menores de 12 años con atención personalizada y paciencia.',
                price: 6000,
                durationMinutes: 35,
                isActive: true
            }
        ];

        console.log('\n--- Sembrando Catálogo de Servicios ---');
        for (const s of defaultServices) {
            const exists = await ServiceModel.findOne({ name: s.name });
            if (exists) {
                console.log(`Servicio '${s.name}' ya existe.`);
            } else {
                await ServiceModel.create(s);
                console.log(`✓ Servicio '${s.name}' creado ($${s.price} - ${s.durationMinutes}m)`);
            }
        }

        // 3. Turnos de Ejemplo
        console.log('\n--- Sembrando Turnos de Muestra ---');
        const appointmentsCount = await AppointmentModel.countDocuments();
        if (appointmentsCount === 0) {
            const now = new Date();
            const tomorrow = new Date(now);
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(15, 0, 0, 0);

            const pastDate = new Date(now);
            pastDate.setDate(pastDate.getDate() - 2);
            pastDate.setHours(16, 30, 0, 0);

            const sampleAppointments = [
                {
                    clientUsername: 'cliente_carlos',
                    clientName: 'Carlos Gómez',
                    clientEmail: 'carlos@correo.com',
                    clientPhone: '+5491199887766',
                    barberUsername: 'barbero_matias',
                    barberName: 'Matías Fade',
                    service: 'Corte + Barba',
                    price: 10000,
                    date: pastDate,
                    durationMinutes: 60,
                    status: 'completed',
                    notes: 'Cliente prefiere degrade alto (Skin Fade) y barba perfilada en punta.',
                    rating: {
                        stars: 5,
                        comment: '¡Excelente corte como siempre! Muy prolijo y puntual.',
                        createdAt: new Date()
                    }
                },
                {
                    clientUsername: 'cliente_carlos',
                    clientName: 'Carlos Gómez',
                    clientEmail: 'carlos@correo.com',
                    clientPhone: '+5491199887766',
                    barberUsername: 'barbero_matias',
                    barberName: 'Matías Fade',
                    service: 'Perfilado de Barba',
                    price: 5000,
                    date: tomorrow,
                    durationMinutes: 30,
                    status: 'confirmed',
                    notes: ''
                }
            ];

            await AppointmentModel.insertMany(sampleAppointments);
            console.log(`✓ ${sampleAppointments.length} turnos de prueba creados (1 completado con review, 1 confirmado a futuro)`);
        } else {
            console.log(`Ya existen ${appointmentsCount} turnos registrados en la base de datos.`);
        }

        console.log('\n=============================================');
        console.log('✓ SEED COMPLETADO EXITOSAMENTE');
        console.log('=============================================');
    } catch (error) {
        console.error('Error durante la inicialización:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Desconectado de la base de datos.');
    }
}

seedDatabase();
