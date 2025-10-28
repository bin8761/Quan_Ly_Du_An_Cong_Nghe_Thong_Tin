import { z } from "zod";
import { Role } from "@prisma/client";

export const getAllUsersSchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
  role: z.nativeEnum(Role).optional(),
  search: z.string().optional(),
});

export const getUserByIdSchema = z.object({
  userId: z.string().uuid("Invalid user ID format"),
});

export const unlockUserSchema = z.object({
  userId: z.string().uuid("Invalid user ID format"),
});

export const updateUserRoleSchema = z.object({
  userId: z.string().uuid("Invalid user ID format"),
  newRole: z.nativeEnum(Role, {
    errorMap: () => ({ message: "Role must be either ADMIN or CUSTOMER" }),
  }),
});

export const deleteUserSchema = z.object({
  userId: z.string().uuid("Invalid user ID format"),
});

export type GetAllUsersInput = z.infer<typeof getAllUsersSchema>;
export type GetUserByIdInput = z.infer<typeof getUserByIdSchema>;
export type UnlockUserInput = z.infer<typeof unlockUserSchema>;
export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
export type DeleteUserInput = z.infer<typeof deleteUserSchema>;

