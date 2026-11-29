import bcrypt from 'bcrypt';

class UserService {
    constructor(userModel) {
        this.userModel = userModel; 
    }

    async getAllUsers() {
        return await this.userModel.find().select('-password'); 
    }

    async getBarbers() {
        return await this.userModel.find({ role: 'barber' }).select('displayName username email phone specialties');
    }

    async getUserByUsername(username) {
        return await this.userModel.findOne({ username: username });
    }

    async createUser(userData) {
        if (!userData.username || userData.username.trim() === '') {
            throw new Error('El nombre de usuario es obligatorio.');
        }

        if (!userData.email || userData.email.trim() === '') {
            throw new Error('El correo electrónico es obligatorio.');
        }

        if (!userData.password || userData.password.trim() === '') {
            throw new Error('La contraseña es obligatoria.');
        }

        const existingUser = await this.userModel.findOne({ username: userData.username.trim() });
        if (existingUser) {
            throw new Error('El nombre de usuario ya existe.');
        }

        const existingEmail = await this.userModel.findOne({ email: userData.email.trim() });
        if (existingEmail) {
            throw new Error('El correo electrónico ya está registrado.');
        }

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(userData.password, saltRounds);
        
        const newUser = new this.userModel({
            ...userData,
            displayName: userData.displayName || userData.username,
            username: userData.username.trim(),
            email: userData.email.trim(),
            password: hashedPassword,
            role: userData.role || 'client'
        });

        return await newUser.save();
    }

    async updateUser(username, updatedData) {
        if (updatedData.password) {
            updatedData.password = await bcrypt.hash(updatedData.password, 10);
        }
        return await this.userModel.findOneAndUpdate(
            { username: username },
            updatedData,
            { new: true }
        ).select('-password');
    }

    async deleteUser(username) {
        return await this.userModel.findOneAndDelete({ username: username });
    }
}

export default UserService;