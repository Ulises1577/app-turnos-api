export class ServiceService {
    constructor(serviceModel) {
        this.serviceModel = serviceModel;
    }

    async getAllServices(onlyActive = true) {
        const filter = onlyActive ? { isActive: true } : {};
        return await this.serviceModel.find(filter).sort({ price: 1 });
    }

    async getServiceById(id) {
        return await this.serviceModel.findById(id);
    }

    async createService(data) {
        if (!data.name || data.name.trim() === '') {
            throw new Error('El nombre del servicio es obligatorio.');
        }
        if (data.price === undefined || data.price < 0) {
            throw new Error('El precio debe ser un número positivo.');
        }

        const existing = await this.serviceModel.findOne({ name: data.name.trim() });
        if (existing) {
            throw new Error('Ya existe un servicio con ese nombre.');
        }

        const newService = new this.serviceModel({
            name: data.name.trim(),
            description: data.description || '',
            price: Number(data.price),
            durationMinutes: data.durationMinutes ? Number(data.durationMinutes) : 45,
            image: typeof data.image === 'string' ? data.image.trim() : (typeof data.imageUrl === 'string' ? data.imageUrl.trim() : ''),
            isActive: data.isActive !== undefined ? data.isActive : true
        });

        return await newService.save();
    }

    async updateService(id, data) {
        const updatePayload = { ...data };
        if (typeof updatePayload.image === 'string') {
            updatePayload.image = updatePayload.image.trim();
        } else if (typeof updatePayload.imageUrl === 'string') {
            updatePayload.image = updatePayload.imageUrl.trim();
            delete updatePayload.imageUrl;
        }

        return await this.serviceModel.findByIdAndUpdate(
            id,
            updatePayload,
            { new: true, runValidators: true }
        );
    }

    async deleteService(id) {
        return await this.serviceModel.findByIdAndDelete(id);
    }
}

export default ServiceService;
