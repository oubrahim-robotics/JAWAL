import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { ADMIN_SESSION_COOKIE_NAME, verifyAdminSessionToken } from "./adminAuth";

export interface CurrentAdmin {
  id: string;
  email: string;
  displayName: string;
  role: "SUPER_ADMIN" | "MODERATOR";
}

export async function getCurrentAdminId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminSessionToken(token);
}

export async function getCurrentAdmin(): Promise<CurrentAdmin | null> {
  const adminId = await getCurrentAdminId();
  if (!adminId) return null;

  const admin = await prisma.admin.findUnique({ where: { id: adminId } });
  if (!admin) return null;

  return { id: admin.id, email: admin.email, displayName: admin.displayName, role: admin.role };
}

export async function isAdminSession(): Promise<boolean> {
  return (await getCurrentAdminId()) !== null;
}

export async function isSuperAdminSession(): Promise<boolean> {
  const admin = await getCurrentAdmin();
  return admin?.role === "SUPER_ADMIN";
}
