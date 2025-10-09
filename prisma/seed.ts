import { PrismaClient, Prisma, Role } from "@prisma/client";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();

const DEFAULT_ADMIN = {
  email: process.env.SEED_ADMIN_EMAIL ?? "admin@beveragehub.local",
  password: process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe123!",
  fullName: process.env.SEED_ADMIN_NAME ?? "BeverageHub Admin",
  phone: process.env.SEED_ADMIN_PHONE ?? null
};

function resolveSaltRounds(): number {
  const saltSource = process.env.SEED_ADMIN_SALT_ROUNDS ?? process.env.BCRYPT_SALT_ROUNDS;
  if (!saltSource) {
    return 12;
  }

  const parsed = Number(saltSource);
  if (Number.isFinite(parsed) && parsed >= 4) {
    return parsed;
  }

  console.warn(`[seed] Invalid salt rounds value (${saltSource}). Falling back to 12.`);
  return 12;
}

const SALT_ROUNDS = resolveSaltRounds();
const FORCE_RESET = (process.env.SEED_ADMIN_FORCE_RESET ?? "").toLowerCase() === "true";

async function ensureDefaultAdmin() {
  const existingAdmin = await prisma.user.findUnique({
    where: { email: DEFAULT_ADMIN.email }
  });

  if (existingAdmin) {
    const updateData: Prisma.UserUpdateInput = {};
    let shouldUpdate = false;

    if (existingAdmin.role !== Role.ADMIN) {
      updateData.role = Role.ADMIN;
      shouldUpdate = true;
    }

    if (FORCE_RESET) {
      updateData.passwordHash = await bcrypt.hash(DEFAULT_ADMIN.password, SALT_ROUNDS);
      shouldUpdate = true;
    }

    if (shouldUpdate) {
      await prisma.user.update({
        where: { id: existingAdmin.id },
        data: updateData
      });
      console.log("[seed] Default admin account updated.");
    } else {
      console.log("[seed] Default admin already present. No changes applied.");
    }

    return;
  }

  const passwordHash = await bcrypt.hash(DEFAULT_ADMIN.password, SALT_ROUNDS);

  await prisma.user.create({
    data: {
      email: DEFAULT_ADMIN.email,
      passwordHash,
      fullName: DEFAULT_ADMIN.fullName,
      phone: DEFAULT_ADMIN.phone,
      role: Role.ADMIN,
      failedAttempts: 0
    }
  });

  console.log("[seed] Default admin account created.");
}

async function main() {
  console.log("[seed] Seeding default admin account...");
  await ensureDefaultAdmin();
  console.log(`[seed] Admin email: ${DEFAULT_ADMIN.email}`);
  console.log("[seed] Password comes from SEED_ADMIN_PASSWORD (default: ChangeMe123!). Please rotate it after login.");
}

main()
  .catch((error) => {
    console.error("[seed] Error while seeding:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
