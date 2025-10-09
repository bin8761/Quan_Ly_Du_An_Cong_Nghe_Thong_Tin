# Product Management TDD Plan

## TDD Rules Applied
- Red-Green-Refactor loop enforced for every vertical slice.
- Write the smallest failing spec before creating implementation files.
- Mock infrastructure boundaries (database, storage, queue) to keep tests deterministic.
- Prefer fast unit tests; add integration coverage only after core domain rules are captured.
- Keep fixtures in factories to avoid brittle test setup.

## Test Backlog

### Validation Layer (Zod)
1. rejects missing required fields (name, sku, categoryId, price).
2. enforces positive price/cost and initialStock >= 0.
3. validates reorderPoint <= initialStock fallback.
4. guards mime type and size for uploaded images.

### Repository Layer (Prisma)
5. persists product with slug and default status.
6. prevents duplicate SKU per tenant (unique).
7. fetches product with eager category data.
8. soft deletes product and retains audit trail row.

### Service Layer (Unit)
9. compose create flow with image upload + initial inventory (see tests/modules/product/product.service.spec.ts).
10. rejects create when category missing.
11. slugifies name and prevents collisions via suffix.
12. update flow replaces image and unlocks previous image on failure.
13. adjustInventory enforces non-negative stock-on-hand.
14. importImageFromUrl uploads remote image and rewrites metadata.

### Controller / Route (Supertest)
15. POST /api/products requires admin auth and returns 201 body.
16. PATCH /api/products/:id validates payload, handles change of category.
17. GET /api/products?category= filters + paginates.
18. DELETE /api/products/:id returns 204 and removes from listings.

### Inventory / Reporting Coupling
19. Low stock alert emitted when reorderPoint crossed.
20. Inventory movement recorded for every adjustInventory call.

## Tooling Tasks
- Add vitest config (done) and seed test database via prisma migrate dev --name test.
- Introduce factories under tests/factories for product/category/inventory.
- Configure storage adapter stub for tests (memory implementation).

## Definition of Done
- All specs green locally (unit + integration).
- Coverage >= 85% for product module services.
- API contract documented in docs/api/product.md after controllers implemented.
- Runbook updated with inventory unlock + image cleanup steps.
