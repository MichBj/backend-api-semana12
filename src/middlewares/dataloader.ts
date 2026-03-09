import DataLoader from 'dataloader';
import { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import Role from '../models/Role';

// Extendemos la interfaz de Request para incluir los loaders de forma segura
export interface CustomRequest extends Request {
  loaders?: {
    roleLoader?: DataLoader<string, Role | null>;
    product?: DataLoader<number, any>; // Para compatibilidad con tu modelo Product
  };
}

export const dataLoaderMiddleware = (req: CustomRequest, res: Response, next: NextFunction) => {
  // Inicializamos el objeto de loaders si no existe
  req.loaders = req.loaders || {};

  // Loader para roles (Actividad C)
  if (!req.loaders.roleLoader) {
    req.loaders.roleLoader = new DataLoader<string, Role | null>(async (roleIds: readonly string[]) => {
      console.log(`[DataLoader] Batching roles: ${roleIds.length} IDs`);

      // Usamos Op.in para asegurar que la consulta SQL sea eficiente
      const roles = await Role.findAll({
        where: {
          id: { [Op.in]: [...roleIds] }
        }
      });

      // Mapeamos los resultados para mantener el orden solicitado por DataLoader
      const roleMap = new Map<string, Role>(roles.map(r => [r.id.toString(), r]));
      
      return roleIds.map(id => roleMap.get(id) || null);
    });
  }

  next();
};