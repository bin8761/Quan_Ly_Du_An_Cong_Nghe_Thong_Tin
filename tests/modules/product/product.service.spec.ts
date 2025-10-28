import { beforeEach, describe, expect, it, vi, type Mocked } from "vitest";
import { ProductService } from "../../../src/modules/product/services/productService";
import type { ProductRepository } from "../../../src/modules/product/repositories/productRepository";
import type { CategoryRepository } from "../../../src/modules/product/repositories/categoryRepository";
import type { InventoryService } from "../../../src/modules/product/services/inventoryService";
import type { ImageStorageService } from "../../../src/modules/product/services/imageStorageService";
import type {
  CreateProductInput,
  UpdateProductInput,
  AdjustInventoryInput
} from "../../../src/modules/product/validation/productSchemas";

const baseProduct = {
  id: "prod-softdrink-001",
  name: "Coca-Cola",
  slug: "coca-cola",
  sku: "DRINK-001",
  description: "Can 330ml",
  price: 12000,
  costPrice: 8000,
  stockOnHand: 120,
  reorderPoint: 24,
  unit: "can",
  status: "ACTIVE" as const,
  categoryId: "cat-softdrink",
  category: {
    id: "cat-softdrink",
    name: "Soft Drink"
  },
  imageUrl: "https://cdn.local/products/prod-softdrink-001.png",
  createdAt: new Date("2024-09-01T00:00:00.000Z"),
  updatedAt: new Date("2024-09-01T00:00:00.000Z")
};

describe("ProductService", () => {
  let productRepository: Mocked<ProductRepository>;
  let categoryRepository: Mocked<CategoryRepository>;
  let inventoryService: Mocked<InventoryService>;
  let imageStorage: Mocked<ImageStorageService>;
  let service: ProductService;

  beforeEach(() => {
    productRepository = {
      findBySku: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
      findById: vi.fn(),
      list: vi.fn()
    } as unknown as Mocked<ProductRepository>;

    categoryRepository = {
      findById: vi.fn(),
      list: vi.fn()
    } as unknown as Mocked<CategoryRepository>;

    inventoryService = {
      recordInitialStock: vi.fn(),
      adjustStock: vi.fn()
    } as unknown as Mocked<InventoryService>;

    imageStorage = {
      upload: vi.fn(),
      delete: vi.fn()
    } as unknown as Mocked<ImageStorageService>;

    service = new ProductService(productRepository, categoryRepository, inventoryService, imageStorage);
  });

  it("creates a product with slug, stored image and initial inventory", async () => {
    const payload: CreateProductInput = {
      name: "Coca-Cola",
      sku: "DRINK-001",
      categoryId: "cat-softdrink",
      description: "Can 330ml",
      price: 12000,
      costPrice: 8000,
      initialStock: 120,
      reorderPoint: 24,
      unit: "can",
      image: {
        originalName: "coca.png",
        buffer: Buffer.from("fake"),
        mimeType: "image/png"
      }
    };

    categoryRepository.findById.mockResolvedValue(baseProduct.category);
    imageStorage.upload.mockResolvedValue(baseProduct.imageUrl);
    productRepository.findBySku.mockResolvedValue(null);
    productRepository.create.mockResolvedValue({ ...baseProduct });

    const result = await service.createProduct(payload);

    expect(categoryRepository.findById).toHaveBeenCalledWith("cat-softdrink");
    expect(imageStorage.upload).toHaveBeenCalledWith({
      buffer: payload.image.buffer,
      mimeType: payload.image.mimeType,
      originalName: payload.image.originalName,
      folder: "products"
    });
    expect(productRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Coca-Cola",
        slug: "coca-cola",
        sku: "DRINK-001",
        categoryId: "cat-softdrink",
        price: 12000,
        costPrice: 8000,
        reorderPoint: 24,
        stockOnHand: 120,
        imageUrl: baseProduct.imageUrl
      })
    );
    expect(inventoryService.recordInitialStock).toHaveBeenCalledWith({
      productId: baseProduct.id,
      quantity: 120,
      unitCost: 8000,
      reason: "initial-stock"
    });
    expect(result).toMatchObject({
      id: baseProduct.id,
      imageUrl: baseProduct.imageUrl,
      stockOnHand: 120,
      category: baseProduct.category
    });
  });

  it("throws a domain error when category does not exist", async () => {
    const payload: CreateProductInput = {
      name: "Pepsi",
      sku: "DRINK-002",
      categoryId: "cat-missing",
      description: "Can 330ml",
      price: 11000,
      costPrice: 7800,
      initialStock: 60,
      reorderPoint: 12,
      unit: "can"
    };

    categoryRepository.findById.mockResolvedValue(null);

    await expect(service.createProduct(payload)).rejects.toMatchObject({
      name: "CategoryNotFoundError",
      categoryId: "cat-missing"
    });
  });

  it("updates core fields and replaces product image", async () => {
    const payload: UpdateProductInput = {
      name: "Coca-Cola Zero",
      description: "Can 320ml",
      price: 13000,
      reorderPoint: 36,
      categoryId: "cat-diet",
      image: {
        originalName: "coke-zero.png",
        buffer: Buffer.from("zero"),
        mimeType: "image/png"
      }
    };

    categoryRepository.findById.mockResolvedValue({ id: "cat-diet", name: "Diet" });
    productRepository.findById.mockResolvedValue(baseProduct);
    imageStorage.upload.mockResolvedValue("https://cdn.local/products/prod-softdrink-001-zero.png");
    productRepository.update.mockResolvedValue({
      ...baseProduct,
      ...payload,
      slug: "coca-cola-zero",
      imageUrl: "https://cdn.local/products/prod-softdrink-001-zero.png",
      category: { id: "cat-diet", name: "Diet" }
    });

    const result = await service.updateProduct(baseProduct.id, payload);

    expect(categoryRepository.findById).toHaveBeenCalledWith("cat-diet");
    expect(imageStorage.upload).toHaveBeenCalled();
    expect(imageStorage.delete).toHaveBeenCalledWith(baseProduct.imageUrl);
    expect(productRepository.update).toHaveBeenCalledWith(
      baseProduct.id,
      expect.objectContaining({
        name: "Coca-Cola Zero",
        slug: "coca-cola-zero",
        description: "Can 320ml",
        price: 13000,
        reorderPoint: 36,
        categoryId: "cat-diet",
        imageUrl: "https://cdn.local/products/prod-softdrink-001-zero.png"
      })
    );
    expect(result).toMatchObject({
      id: baseProduct.id,
      name: "Coca-Cola Zero",
      category: { id: "cat-diet", name: "Diet" },
      imageUrl: "https://cdn.local/products/prod-softdrink-001-zero.png"
    });
  });

  it("adjusts inventory and records movement history", async () => {
    const payload: AdjustInventoryInput = {
      productId: baseProduct.id,
      quantityDelta: -12,
      reason: "order-#1234"
    };

    productRepository.findById.mockResolvedValue(baseProduct);
    inventoryService.adjustStock.mockResolvedValue({
      ...baseProduct,
      stockOnHand: 108
    });

    const result = await service.adjustInventory(payload);

    expect(productRepository.findById).toHaveBeenCalledWith(baseProduct.id);
    expect(inventoryService.adjustStock).toHaveBeenCalledWith({
      productId: baseProduct.id,
      quantityDelta: -12,
      reason: "order-#1234"
    });
    expect(result).toMatchObject({ stockOnHand: 108 });
  });

  it("removes a product and cleans up stored image", async () => {
    productRepository.findById.mockResolvedValue(baseProduct);

    await service.deleteProduct(baseProduct.id);

    expect(productRepository.remove).toHaveBeenCalledWith(baseProduct.id);
    expect(imageStorage.delete).toHaveBeenCalledWith(baseProduct.imageUrl);
  });
});
