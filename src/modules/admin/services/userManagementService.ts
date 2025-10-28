import { PrismaClient, Role } from "@prisma/client";
import { logger } from "../../../logger";

const prisma = new PrismaClient();
const adminLogger = logger.child({ module: "admin-user-management" });

export interface GetAllUsersOptions {
  page?: number;
  limit?: number;
  role?: Role;
  search?: string;
  includeDeleted?: boolean;
}

export interface GetAllUsersResult {
  users: Array<{
    id: string;
    email: string;
    fullName: string;
    phone: string | null;
    role: Role;
    failedAttempts: number;
    lockedUntil: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }>;
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface UpdateUserRoleInput {
  userId: string;
  newRole: Role;
  adminId: string;
}

export interface DeleteUserInput {
  userId: string;
  adminId: string;
}

/**
 * Get all users with pagination and filtering
 */
export async function getAllUsers(
  options: GetAllUsersOptions = {}
): Promise<GetAllUsersResult> {
  const {
    page = 1,
    limit = 20,
    role,
    search,
    includeDeleted = false,
  } = options;

  const skip = (page - 1) * limit;

  // Build where clause
  const where: any = {};

  if (role) {
    where.role = role;
  }

  if (search) {
    where.OR = [
      { email: { contains: search } },
      { fullName: { contains: search } },
      { phone: { contains: search } },
    ];
  }

  // Get total count
  const total = await prisma.user.count({ where });

  // Get users
  const users = await prisma.user.findMany({
    where,
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      role: true,
      failedAttempts: true,
      lockedUntil: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { createdAt: "desc" },
    skip,
    take: limit,
  });

  const totalPages = Math.ceil(total / limit);

  adminLogger.info("admin.users.list", {
    total,
    page,
    limit,
    filters: { role, search },
  });

  return {
    users,
    pagination: {
      total,
      page,
      limit,
      totalPages,
    },
  };
}

/**
 * Get user by ID with detailed information
 */
export async function getUserById(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      role: true,
      failedAttempts: true,
      lockedUntil: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: {
          orders: true,
          refreshTokens: true,
        },
      },
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  adminLogger.info("admin.users.view", { userId });

  return user;
}

/**
 * Unlock a user account
 */
export async function unlockUser(userId: string, adminId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      failedAttempts: 0,
      lockedUntil: null,
    },
    select: {
      id: true,
      email: true,
      fullName: true,
      failedAttempts: true,
      lockedUntil: true,
    },
  });

  adminLogger.info("admin.users.unlock", {
    userId,
    adminId,
    userEmail: user.email,
  });

  return updatedUser;
}

/**
 * Update user role
 */
export async function updateUserRole(input: UpdateUserRoleInput) {
  const { userId, newRole, adminId } = input;

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error("User not found");
  }

  // Prevent changing own role
  if (userId === adminId) {
    throw new Error("Cannot change your own role");
  }

  const oldRole = user.role;

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { role: newRole },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      updatedAt: true,
    },
  });

  adminLogger.info("admin.users.role_updated", {
    userId,
    adminId,
    userEmail: user.email,
    oldRole,
    newRole,
  });

  return updatedUser;
}

/**
 * Delete user (soft delete by marking account as inactive)
 * For hard delete, we'd need to handle cascading deletes carefully
 */
export async function deleteUser(input: DeleteUserInput) {
  const { userId, adminId } = input;

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error("User not found");
  }

  // Prevent deleting own account
  if (userId === adminId) {
    throw new Error("Cannot delete your own account");
  }

  // Check if user has active orders
  const activeOrders = await prisma.order.count({
    where: {
      userId,
      status: {
        in: ["PENDING", "PROCESSING", "SHIPPED"],
      },
    },
  });

  if (activeOrders > 0) {
    throw new Error(
      "Cannot delete user with active orders. Please complete or cancel their orders first."
    );
  }

  // Delete user refresh tokens first
  await prisma.refreshToken.deleteMany({
    where: { userId },
  });

  // Delete user cart items
  await prisma.cartItem.deleteMany({
    where: {
      cart: {
        userId,
      },
    },
  });

  // Delete user cart
  await prisma.cart.deleteMany({
    where: { userId },
  });

  // Finally delete the user
  await prisma.user.delete({
    where: { id: userId },
  });

  adminLogger.warn("admin.users.deleted", {
    userId,
    adminId,
    userEmail: user.email,
    userRole: user.role,
  });

  return { success: true, message: "User deleted successfully" };
}

/**
 * Get user statistics
 */
export async function getUserStats() {
  const [totalUsers, totalAdmins, totalCustomers, lockedUsers] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: "ADMIN" } }),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.user.count({
        where: {
          OR: [
            { lockedUntil: { gt: new Date() } },
            { failedAttempts: { gte: 5 } },
          ],
        },
      }),
    ]);

  // Get new users in last 7 days
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const newUsersThisWeek = await prisma.user.count({
    where: {
      createdAt: { gte: sevenDaysAgo },
    },
  });

  return {
    totalUsers,
    totalAdmins,
    totalCustomers,
    lockedUsers,
    newUsersThisWeek,
  };
}

