import { z } from "zod";

const emailSchema = z
  .string({ required_error: "Email is required" })
  .trim()
  .min(1, "Email is required")
  .email("Invalid email address");

const passwordSchema = z
  .string({ required_error: "Password is required" })
  .min(8, "Password must be at least 8 characters long")
  .max(72, "Password must not exceed 72 characters")
  .regex(/[a-z]/, "Password must include at least one lowercase letter")
  .regex(/[A-Z]/, "Password must include at least one uppercase letter")
  .regex(/[0-9]/, "Password must include at least one number")
  .regex(/[^A-Za-z0-9]/, "Password must include at least one special character");

const phoneSchema = z
  .string()
  .trim()
  .regex(/^[0-9+\-()\s]{6,20}$/u, "Invalid phone number")
  .optional();

const addressSchema = z
  .object({
    line1: z.string().trim().min(1, "Address line 1 is required").max(255),
    line2: z.string().trim().max(255).optional(),
    city: z.string().trim().min(1, "City is required").max(128),
    state: z.string().trim().min(1, "State or province is required").max(128).optional(),
    postalCode: z.string().trim().min(1, "Postal code is required").max(20),
    country: z.string().trim().min(1, "Country is required").max(128)
  })
  .partial()
  .refine(
    (value) => {
      if (!value) {
        return true;
      }

      const requiredFields: Array<keyof typeof value> = ["line1", "city", "postalCode", "country"];
      return requiredFields.every((field) => {
        const fieldValue = value[field];
        return typeof fieldValue === "string" && fieldValue.trim().length > 0;
      });
    },
    {
      message: "Address must include line1, city, postalCode, and country when provided"
    }
  )
  .optional();

export const registerSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
    fullName: z.string().trim().min(1, "Full name is required").max(191),
    phone: phoneSchema,
    address: addressSchema
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password confirmation does not match",
    path: ["confirmPassword"]
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required")
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token is required")
});

export const logoutSchema = z
  .object({
    refreshToken: z.string().trim().min(1, "Refresh token is required").optional(),
    all: z.boolean().optional()
  })
  .refine(
    (data) => {
      if (data.all) {
        return data.refreshToken === undefined;
      }

      return typeof data.refreshToken === "string" && data.refreshToken.length > 0;
    },
    {
      message: "Provide refreshToken or set all=true",
      path: ["refreshToken"]
    }
  );

export const forgotPasswordSchema = z.object({
  email: emailSchema
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Reset token is required"),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password")
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Password confirmation does not match",
    path: ["confirmPassword"]
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password")
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Password confirmation does not match",
    path: ["confirmPassword"]
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must differ from the current password",
    path: ["newPassword"]
  });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshInput = z.infer<typeof refreshSchema>;
export type LogoutInput = z.infer<typeof logoutSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const AuthSchemas = {
  register: registerSchema,
  login: loginSchema,
  refresh: refreshSchema,
  logout: logoutSchema,
  forgotPassword: forgotPasswordSchema,
  resetPassword: resetPasswordSchema,
  changePassword: changePasswordSchema
} as const;
