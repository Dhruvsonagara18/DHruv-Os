import crypto from "node:crypto";
import { getPrisma } from "@/lib/db/prisma";
import type { ContactInput } from "@/lib/validation/schemas";

export interface ContactSaveResult {
  persisted: boolean;
  storageMode: "postgresql" | "validation-only";
  id?: string;
}

function hashIp(ip: string): string {
  return crypto.createHash("sha256").update(ip).digest("hex").slice(0, 24);
}

export async function saveContactMessage(
  input: ContactInput,
  clientIp: string
): Promise<ContactSaveResult> {
  const prisma = getPrisma();
  if (!prisma) {
    return { persisted: false, storageMode: "validation-only" };
  }

  try {
    const created = await prisma.contactMessage.create({
      data: {
        senderName: input.name,
        senderEmail: input.email,
        subject: input.subject,
        body: input.message,
        ipHash: hashIp(clientIp),
      },
      select: { id: true },
    });

    return {
      persisted: true,
      storageMode: "postgresql",
      id: created.id,
    };
  } catch {
    return { persisted: false, storageMode: "validation-only" };
  }
}
