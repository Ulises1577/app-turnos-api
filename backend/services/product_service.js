export class ProductService {
  constructor(productModel) {
    this.productModel = productModel;
  }

  /**
   * Obtiene el listado de herramientas con filtros opcionales.
   * @param {Object} filters - { category, search, includeInactive }
   */
  async getAll({ category, search, includeInactive = false } = {}) {
    const query = {};

    if (!includeInactive) {
      query.isActive = true;
    }

    if (category && category !== 'todas') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
      ];
    }

    return await this.productModel.find(query).sort({ createdAt: -1 });
  }

  /**
   * Obtiene una herramienta por su ID.
   */
  async getById(id) {
    const product = await this.productModel.findById(id);
    if (!product) {
      const error = new Error('Herramienta no encontrada');
      error.status = 404;
      throw error;
    }
    return product;
  }

  /**
   * Crea una nueva herramienta en el catálogo.
   */
  async create(data) {
    const newProduct = new this.productModel(data);
    return await newProduct.save();
  }

  /**
   * Actualiza los datos o stock de una herramienta existente.
   */
  async update(id, data) {
    const updated = await this.productModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!updated) {
      const error = new Error('Herramienta no encontrada para actualizar');
      error.status = 404;
      throw error;
    }

    return updated;
  }

  /**
   * Elimina una herramienta por ID.
   */
  async delete(id) {
    const deleted = await this.productModel.findByIdAndDelete(id);
    if (!deleted) {
      const error = new Error('Herramienta no encontrada para eliminar');
      error.status = 404;
      throw error;
    }
    return deleted;
  }
}