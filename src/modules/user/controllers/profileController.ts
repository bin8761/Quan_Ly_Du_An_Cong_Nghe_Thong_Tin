import { Request, Response } from "express";
import { z, ZodError } from "zod";
import { updateProfile } from "../services/profileService";

const updateProfileSchema = z.object({
  fullName: z.string().min(1, "Họ tên là bắt buộc").max(191, "Họ tên quá dài").optional(),
  phone: z.string().regex(/^[0-9]{10}$/, "Số điện thoại phải có đúng 10 chữ số").optional().nullable(),
});

function formatZodError(error: ZodError) {
  return error.errors.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));
}

export async function updateProfileController(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const userId = req.authContext?.user?.id;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const input = updateProfileSchema.parse(req.body);
    const result = await updateProfile(userId, input);

    res.status(200).json({
      user: {
        ...result.user,
        createdAt: result.user.createdAt.toISOString(),
        updatedAt: result.user.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(422).json({
        message: "Dữ liệu không hợp lệ",
        errors: formatZodError(error),
      });
      return;
    }

    console.error("[updateProfile] Unexpected error", error);
    res.status(500).json({ message: "Cập nhật thông tin thất bại" });
  }
}

