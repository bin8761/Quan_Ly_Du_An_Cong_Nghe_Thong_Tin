import { PrismaClient, Product, ProductCategory } from "@prisma/client";

export interface ProductFilters {
  page?: number;
  limit?: number;
  category?: ProductCategory;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: "name" | "price" | "createdAt";
  sortOrder?: "asc" | "desc";
}

export interface ProductListResult {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function getProducts(
  prisma: PrismaClient,
  filters: ProductFilters = {}
): Promise<ProductListResult> {
  const {
    page = 1,
    limit = 10,
    category,
    search,
    minPrice,
    maxPrice,
    sortBy = "createdAt",
    sortOrder = "desc"
  } = filters;

  const skip = (page - 1) * limit;

  // Build where clause
  const where: any = {
    AND: [
      { isActive: true }
    ]
  };

  if (category) {
    where.AND.push({ category });
  }

  if (search) {
    // MySQL is case-insensitive by default for utf8mb4_unicode_ci collation
    where.AND.push({
      OR: [
        { name: { contains: search } },
        { description: { contains: search } },
        { brand: { contains: search } }
      ]
    });
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceFilter: any = {};
    if (minPrice !== undefined) {
      priceFilter.gte = String(minPrice); // Convert to string for Decimal comparison
    }
    if (maxPrice !== undefined) {
      priceFilter.lte = String(maxPrice); // Convert to string for Decimal comparison
    }
    where.AND.push({ price: priceFilter });
  }

  // Build orderBy clause
  const orderBy: any = {};
  orderBy[sortBy] = sortOrder;

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take: limit
    }),
    prisma.product.count({ where })
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    products,
    total,
    page,
    limit,
    totalPages
  };
}

export async function getProductById(
  prisma: PrismaClient,
  id: string
): Promise<Product | null> {
  return prisma.product.findFirst({
    where: {
      id,
      isActive: true
    }
  });
}

export async function createProduct(
  prisma: PrismaClient,
  data: {
    name: string;
    description?: string;
    price: number;
    category: ProductCategory;
    brand?: string;
    imageUrl?: string;
    stock?: number;
  }
): Promise<Product> {
  return prisma.product.create({
    data: {
      name: data.name,
      description: data.description,
      price: data.price,
      category: data.category,
      brand: data.brand,
      imageUrl: data.imageUrl,
      stock: data.stock || 0
    }
  });
}

export async function updateProduct(
  prisma: PrismaClient,
  id: string,
  data: {
    name?: string;
    description?: string;
    price?: number;
    category?: ProductCategory;
    brand?: string;
    imageUrl?: string;
    stock?: number;
    isActive?: boolean;
  }
): Promise<Product | null> {
  return prisma.product.update({
    where: { id },
    data
  });
}

export async function deleteProduct(
  prisma: PrismaClient,
  id: string
): Promise<Product | null> {
  // Soft delete by setting isActive to false
  return prisma.product.update({
    where: { id },
    data: { isActive: false }
  });
}

export async function getProductCategories(): Promise<ProductCategory[]> {
  return Object.values(ProductCategory);
}
