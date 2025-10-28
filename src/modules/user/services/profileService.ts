import prisma from "../../../lib/prisma";
import { logger } from "../../../logger";

const profileLogger = logger.child({ module: "user-profile" });

export interface UpdateProfileInput {
  fullName?: string;
  phone?: string | null;
}

export interface UpdateProfileResult {
  user: {
    id: string;
    email: string;
    fullName: string;
    phone: string | null;
    role: string;
    createdAt: Date;
    updatedAt: Date;
  };
}

export async function updateProfile(
  userId: string,
  input: UpdateProfileInput
): Promise<UpdateProfileResult> {
  const updateData: any = {};

  if (input.fullName !== undefined) {
    updateData.fullName = input.fullName.trim();
  }

  if (input.phone !== undefined) {
    updateData.phone = input.phone ? input.phone.trim() : null;
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: updateData,
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  profileLogger.info("user.profile.updated", {
    userId,
    fields: Object.keys(updateData),
  });

  return { user };
}

