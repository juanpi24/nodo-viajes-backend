import * as packageRepository from '../repositories/packageRepository.js';

const buildAccentInsensitiveRegex = (text) => {
  const normalized = text
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const pattern = normalized
    .replace(/a/gi, '[aáàäâ]')
    .replace(/e/gi, '[eéèëê]')
    .replace(/i/gi, '[iíìïî]')
    .replace(/o/gi, '[oóòöô]')
    .replace(/u/gi, '[uúùüû]')
    .replace(/n/gi, '[nñ]');

  return new RegExp(pattern, 'i');
};

export const listPackages = async (query) => {
  const {
    page = 1,
    limit = 10,
    search,
    categoria,
    minPrecio,
    maxPrecio,
  } = query;

  const filter = {};
  if (search && search.trim()) {
    const searchRegex = buildAccentInsensitiveRegex(search);
    filter.$or = [{ titulo: searchRegex }, { destino: searchRegex }];
  }
  if (categoria && categoria !== 'Todas') filter.categoria = categoria;
  if (minPrecio || maxPrecio) {
    filter.precio = {};
    if (minPrecio) filter.precio.$gte = Number(minPrecio);
    if (maxPrecio) filter.precio.$lte = Number(maxPrecio);
  }

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.max(1, Number(limit));
  const skip = (pageNum - 1) * limitNum;

  const [data, total] = await Promise.all([
    packageRepository.findAll(filter, skip, limitNum),
    packageRepository.countAll(filter),
  ]);

  return {
    data,
    meta: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  };
};

export const getPackageById = async (id) => {
  const pkg = await packageRepository.findById(id);
  if (!pkg) {
    const error = new Error('Paquete no encontrado');
    error.status = 404;
    throw error;
  }
  return pkg;
};

export const createPackage = async (data) => packageRepository.create(data);

export const updatePackage = async (id, data) => {
  const pkg = await packageRepository.update(id, data);
  if (!pkg) {
    const error = new Error('Paquete no encontrado');
    error.status = 404;
    throw error;
  }
  return pkg;
};

export const deletePackage = async (id) => {
  const pkg = await packageRepository.remove(id);
  if (!pkg) {
    const error = new Error('Paquete no encontrado');
    error.status = 404;
    throw error;
  }
  return pkg;
};
