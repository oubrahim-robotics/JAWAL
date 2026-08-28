import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { HOST_SESSION_COOKIE_NAME, verifyHostSessionToken } from "./hostAuth";

export interface CurrentHost {
  id: string;
  email: string;
  displayName: string;
  bio: string;
  photoUrl: string | null;
}

export async function getCurrentHostId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(HOST_SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyHostSessionToken(token);
}

export async function getCurrentHost(): Promise<CurrentHost | null> {
  const hostId = await getCurrentHostId();
  if (!hostId) return null;

  const host = await prisma.host.findUnique({ where: { id: hostId } });
  if (!host) return null;

  return {
    id: host.id,
    email: host.email,
    displayName: host.displayName,
    bio: host.bio,
    photoUrl: host.photoUrl,
  };
}
