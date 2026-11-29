// Punto central de inyección de dependencias
import UserService from './services/user_service.js';
import UserModel from './mongo_models/user_model.js';

import sessionMongo from './mongo_models/session_mongo.js';
import { SessionService } from './services/session_service.js';
import { LoginService } from './services/login_service.js';

import AppointmentModel from './mongo_models/appointment_mongo.js';
import AppointmentService from './services/appointment_service.js';

import ServiceModel from './mongo_models/service_mongo.js';
import ServiceService from './services/service_service.js';

const userService = new UserService(UserModel);
const sessionService = new SessionService(sessionMongo);
const loginService = new LoginService(userService, sessionService);
const appointmentService = new AppointmentService(AppointmentModel, UserModel);
const serviceService = new ServiceService(ServiceModel);

export default {
    userService,
    sessionService,
    loginService,
    appointmentService,
    serviceService,
    UserModel,
    AppointmentModel,
    ServiceModel
};