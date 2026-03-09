import { DataTypes, Model, InferAttributes, InferCreationAttributes, Op, CreationOptional } from 'sequelize';
import sequelize from '../config/database';
import DataLoader from 'dataloader';

class Product extends Model<InferAttributes<Product>, InferCreationAttributes<Product>> {
  declare id: CreationOptional<number>;
  declare name: string;
  declare price: number;
  declare stock: number;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

Product.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    stock: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  },
  {
    sequelize,
    modelName: 'Product',
    tableName: 'products',
    timestamps: true,
  }
);

// Lógica de DataLoader integrada para evitar N+1 (Actividad C)
export const getProductLoader = (req: any): DataLoader<number, Product | null> => {
  if (!req.loaders) req.loaders = {};
  
  if (!req.loaders.product) {
    req.loaders.product = new DataLoader<number, Product | null>(
      async (ids: readonly number[]) => {
        console.log(`[Product Loader] Batch loading ${ids.length} IDs`);
        const products = await Product.findAll({
          where: { id: { [Op.in]: [...ids] } },
        });
        const map = new Map<number, Product>(products.map(p => [p.id, p]));
        return ids.map(id => map.get(id) || null);
      }
    );
  }
  return req.loaders.product;
};

export default Product;