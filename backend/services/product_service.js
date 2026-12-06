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
    const payload = {
      name: data.name,
      brand: data.brand,
      category: data.category,
      description: data.description,
      price: data.price !== undefined ? Number(data.price) : data.price,
      stock: data.stock !== undefined ? Number(data.stock) : 0,
      imageUrl: data.imageUrl ?? data.image,
      discountPercentage:
        data.discountPercentage !== undefined && data.discountPercentage !== ''
          ? Number(data.discountPercentage)
          : 0,
      isActive: data.isActive !== undefined ? data.isActive : true,
    };

    const newProduct = new this.productModel(payload);
    return await newProduct.save();
  }

  /**
   * Actualiza los datos, stock u oferta de una herramienta existente.
   */
  async update(id, data) {
    const allowedFields = [
      'name',
      'brand',
      'category',
      'description',
      'price',
      'stock',
      'imageUrl',
      'discountPercentage',
      'isActive',
    ];

    const updateData = {};
    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updateData[field] = data[field];
      }
    }

    if (updateData.imageUrl === undefined && typeof data.image === 'string') {
      updateData.imageUrl = data.image;
    }

    if (updateData.price !== undefined) {
      updateData.price = Number(updateData.price);
    }
    if (updateData.stock !== undefined) {
      updateData.stock = Number(updateData.stock);
    }
    if (updateData.discountPercentage !== undefined) {
      updateData.discountPercentage =
        updateData.discountPercentage === '' ? 0 : Number(updateData.discountPercentage);
    }

    const updated = await this.productModel.findByIdAndUpdate(
      id,
      { $set: updateData },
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