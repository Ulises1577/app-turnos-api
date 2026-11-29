import express from 'express';
import dependencies from '../dependencies.js';
import checkAuthorizationTokenMiddleware from '../middlewares/check_autorization_middleware.js';
import checkRoleMiddleware from '../middlewares/check_role_middleware.js';

const userRouter = express.Router();
const { userService } = dependencies; 

// POST /register - Registro público para clientes
userRouter.post('/register', async (req, res, next) => {
    try {
        const clientData = {
            ...req.body,
            role: 'client' // Forzamos a que el registro público sea siempre cliente
        };
        const newUser = await userService.createUser(clientData);
        res.status(201).json({
            message: 'Registro exitoso',
            username: newUser.username,
            displayName: newUser.displayName,
            email: newUser.email,
            phone: newUser.phone,
            role: newUser.role
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// GET /me - Perfil del usuario actualmente autenticado
userRouter.get('/me', checkAuthorizationTokenMiddleware, async (req, res, next) => {
    try {
        const user = await userService.getUserByUsername(req.session.username);
        if (!user) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }
        res.status(200).json({
            username: user.username,
            displayName: user.displayName,
            email: user.email,
            phone: user.phone,
            role: user.role,
            specialties: user.specialties
        });
    } catch (error) {
        next(error);
    }
});

// GET /barbers - Lista de profesionales/barberos para que el cliente pueda elegir
userRouter.get('/barbers', checkAuthorizationTokenMiddleware, async (req, res, next) => {
    try {
        const barbers = await userService.getBarbers();
        res.status(200).json(barbers);
    } catch (error) {
        next(error);
    }
});

// GET / - Ver todos los usuarios (Solo Admin)
userRouter.get('/', 
    checkAuthorizationTokenMiddleware,
    checkRoleMiddleware(['admin']),
    async (req, res, next) => {
        try {
            const users = await userService.getAllUsers();
            res.status(200).json(users);
        } catch (error) {
            next(error);
        }
    }
);

// GET /:username - Usuario por username (Solo Admin)
userRouter.get('/:username', 
    checkAuthorizationTokenMiddleware, 
    checkRoleMiddleware(['admin']), 
    async (req, res, next) => {
        try {
            const { username } = req.params;
            const user = await userService.getUserByUsername(username);
            if (!user) {
                return res.status(404).json({ error: 'Usuario no encontrado' });
            }
            res.status(200).json({
                username: user.username,
                displayName: user.displayName,
                email: user.email,
                phone: user.phone,
                role: user.role,
                specialties: user.specialties
            }); 
        } catch (error) {
            next(error);
        }
    }
);

// POST / - Crear usuario con cualquier rol (Solo Admin: para crear barberos o admins)
userRouter.post('/',
    checkAuthorizationTokenMiddleware,
    checkRoleMiddleware(['admin']), 
    async (req, res, next) => {
        try {
            const newUser = await userService.createUser(req.body);
            res.status(201).json({
                message: 'Usuario creado exitosamente',
                username: newUser.username,
                displayName: newUser.displayName,
                email: newUser.email,
                phone: newUser.phone,
                role: newUser.role,
                specialties: newUser.specialties
            });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
);

// PATCH /:username - Modificar usuario (Solo Admin)
userRouter.patch('/:username',
    checkAuthorizationTokenMiddleware,
    checkRoleMiddleware(['admin']),
    async (req, res, next) => {
        try {
            const { username } = req.params;
            const updatedUser = await userService.updateUser(username, req.body);
            if (!updatedUser) {
                return res.status(404).json({ error: 'Usuario no encontrado' });
            }
            res.status(200).json({
                message: 'Usuario actualizado correctamente',
                user: updatedUser
            });
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
);

// DELETE /:username - Eliminar usuario (Solo Admin)
userRouter.delete('/:username', 
    checkAuthorizationTokenMiddleware, 
    checkRoleMiddleware(['admin']),
    async (req, res, next) => {
        try {
            const { username } = req.params;
            const deletedUser = await userService.deleteUser(username);
            if (!deletedUser) {
                return res.status(404).json({ error: 'Usuario no encontrado' });
            }
            res.status(200).json({ message: 'Usuario eliminado correctamente' });
        } catch (error) {
            next(error);
        }   
    }
);

export default userRouter;