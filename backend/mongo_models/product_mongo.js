import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'El nombre de la herramienta es obligatorio'],
      trim: true,
      minlength: [3, 'El nombre debe tener al menos 3 caracteres'],
    },
    brand: {
      type: String,
      required: [true, 'La marca es obligatoria'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'La categoría es obligatoria'],
      enum: {
        values: ['maquinas', 'patilleras', 'tijeras', 'afeitado', 'insumos', 'accesorios'],
        message: 'Categoría no válida: {VALUE}',
      },
    },
    description: {
      type: String,
      required: [true, 'La descripción es obligatoria'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'El precio es obligatorio'],
      min: [0, 'El precio no puede ser negativo'],
    },
    stock: {
      type: Number,
      required: [true, 'El stock es obligatorio'],
      min: [0, 'El stock no puede ser negativo'],
      default: 0,
    },
    imageUrl: {
      type: String,
      required: [true, 'La imagen del producto es obligatoria'],
      trim: true,
    },
    discountPercentage: {
      type: Number,
      default: 0,
      min: [0, 'El descuento no puede ser negativo'],
      max: [99, 'El descuento no puede superar el 99%'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // Genera automáticamente createdAt y updatedAt
  }
);

export const ProductModel = mongoose.model('Product', productSchema);