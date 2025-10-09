# Product Management Task Breakdown

## Database & Schema
- [ ] **Task 1:** Model Product, Category, InventoryMovement, and supporting enums in prisma/schema.prisma; add relations, indexes, and slug/sku constraints (TDD backlog 5-8, 13).
- [ ] **Task 2:** Create Prisma migrations for new tables and relations; apply locally with 
pm run prisma:migrate and document decisions in docs/migrations.md.
- [ ] **Task 3:** Extend prisma/seed.ts to insert default categories, sample products, and reorder thresholds for demo/testing environments.

## Validation & DTOs
- [ ] **Task 4:** Implement Zod schemas for create/update/list product payloads, including image metadata and inventory adjustments (backlog 1-4).
- [ ] **Task 5:** Export schema-derived types for service/controller usage; centralise slug + SKU format helpers.

## Repositories & Data Access
- [ ] **Task 6:** Build CategoryRepository and ProductRepository with Prisma, covering CRUD, pagination, filtering, and eager loads (backlog 5-8).
- [ ] **Task 7:** Implement InventoryMovementRepository for recording stock changes and querying history.
- [ ] **Task 8:** Add repository-level soft-delete support and audit logging hooks.

## Services & Business Logic
- [ ] **Task 9:** Create ProductService orchestration (create/update/delete/list) aligned with unit specs (backlog 9-14).
- [ ] **Task 10:** Implement InventoryService to encapsulate stock adjustments, validation, and alert triggers (backlog 13, 19-20).
- [ ] **Task 11:** Introduce ImageStorageService abstraction with filesystem/S3 adapters and safeguards for replacements.
- [ ] **Task 12:** Wire domain events or pub/sub for low-stock notifications and change logging.

## HTTP Layer
- [ ] **Task 13:** Define Express routes under /api/products with admin auth guard and rate limiting where appropriate.
- [ ] **Task 14:** Implement controllers using validation schemas, service calls, and consistent response serialization (backlog 15-18).
- [ ] **Task 15:** Add upload middleware (e.g., Multer/S3) with file size/type checks and integrate with image service.

## Testing Strategy skip đéo làm 

- [ ] **Task 16:** Ensure existing unit specs (	ests/modules/product/product.service.spec.ts) pass by completing implementation.
- [ ] **Task 17:** Add validation unit tests mirroring Zod rules (backlog 1-4).
- [ ] **Task 18:** Write repository integration tests with a test database, covering unique constraints and eager loads (backlog 5-8).
- [ ] **Task 19:** Add Supertest integration suites for CRUD endpoints, including auth scenarios and pagination (backlog 15-18).
- [ ] **Task 20:** Cover inventory/alert flows and image replacement edge cases; target ?85% coverage for product module.

## Tooling & Infrastructure
- [ ] **Task 21:** Provision in-memory storage/Redis stubs for tests; ensure Vitest configuration handles setup/teardown.
- [ ] **Task 22:** Update CI scripts (if any) to include product tests and migrations.
- [ ] **Task 23:** Document required env vars (storage buckets, image limits) in .env.example and config docs.

## Documentation & Operations
- [ ] **Task 24:** Produce API reference (docs/api/product.md) with request/response examples and error codes.
- [ ] **Task 25:** Update runbook with stock adjustment procedures, low-stock alert handling, and image cleanup guidance.
- [ ] **Task 26:** Sync project overview to reflect the new product module once delivered.
