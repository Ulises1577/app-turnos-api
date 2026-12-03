import express from 'express';
import userRouter from './user_router.js';
import loginRouter from './login_router.js';
import appointmentRouter from './appointment_router.js';
import serviceRouter from './service_router.js';
import { createProductRouter } from './product_router.js';
import dependencies from '../dependencies.js';
import checkAuthorizationTokenMiddleware from '../middlewares/check_autorization_middleware.js';
import checkRoleMiddleware from '../middlewares/check_role_middleware.js';

const apiRouter = express.Router();

apiRouter.use('/users', userRouter);
apiRouter.use('/login', loginRouter);
apiRouter.use('/appointments', appointmentRouter);
apiRouter.use('/services', serviceRouter);
apiRouter.use(
  '/products',
  createProductRouter({
    productService: dependencies.productService,
    checkAuthorization: checkAuthorizationTokenMiddleware,
    checkRole: checkRoleMiddleware,
  })
);

export default apiRouter;