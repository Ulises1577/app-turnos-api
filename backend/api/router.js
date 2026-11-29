import express from 'express';
import userRouter from './user_router.js';
import loginRouter from './login_router.js';
import appointmentRouter from './appointment_router.js';
import serviceRouter from './service_router.js';

const apiRouter = express.Router();

apiRouter.use('/users', userRouter);
apiRouter.use('/login', loginRouter);
apiRouter.use('/appointments', appointmentRouter);
apiRouter.use('/services', serviceRouter);

export default apiRouter;