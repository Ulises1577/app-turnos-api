import mongoose from 'mongoose';
import { config } from '../config.js';
import { ProductModel } from '../mongo_models/product_mongo.js';

const initialProducts = [
  {
    name: 'Magic Clip Cordless 5 Star',
    brand: 'Wahl',
    category: 'maquinas',
    description: 'Cortadora inalámbrica profesional con cuchilla Stagger-Tooth de dientes escalonados para desvanecidos precisos y motor rotativo de alta potencia.',
    price: 245000,
    stock: 8,
    imageUrl: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'SkeletonFX Outliner Gold',
    brand: 'BaBylissPRO',
    category: 'patilleras',
    description: 'Patillera de precisión con cuchilla en T expuesta 360° de titanio ajustable a cero, ideal para contornos, diseños y líneas limpias.',
    price: 289000,
    stock: 5,
    imageUrl: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Tijera Filo Navaja 6.0" Acero Japonés',
    brand: 'Jaguar Solingen',
    category: 'tijeras',
    description: 'Tijera ergonómica de acero inoxidable templado al hielo con tornillo de tensión regulable para técnicas de desfilado y corte en seco.',
    price: 98000,
    stock: 12,
    imageUrl: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'ProFoil Lithium Titanium Shaver',
    brand: 'Andis',
    category: 'afeitado',
    description: 'Afeitadora de láminas hipoalergénicas de titanio dorado para acabados al ras sin irritación y limpieza de cuello.',
    price: 165000,
    stock: 6,
    imageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Polvo Texturizador Mate Volumen 20g',
    brand: 'Black Fade Lab',
    category: 'insumos',
    description: 'Polvo de fijación flexible y acabado seco natural. Aporta densidad instantánea sin dejar residuos visibles.',
    price: 18500,
    stock: 25,
    imageUrl: 'https://images.unsplash.com/photo-1626808642875-0aa545482dfb?auto=format&fit=crop&w=800&q=80',
  },
];

async function seedProducts() {
  try {
    await mongoose.connect(config.mongoUri);
    console.log('Conectado a MongoDB Atlas...');

    await ProductModel.deleteMany({});
    const inserted = await ProductModel.insertMany(initialProducts);
    console.log(`Se cargaron ${inserted.length} herramientas exitosamente.`);
  } catch (error) {
    console.error('Error ejecutando seed de productos:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seedProducts();
