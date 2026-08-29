import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { PROVIDER_SESSION_COOKIE_NAME, verifyProviderSessionToken } from "./providerAuth";

export interface CurrentProvider {
  id: string;
  email: string;
  displayName: string;
  bio: string;
  photoUrl: string | null;
}

export async function getCurrentProviderId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(PROVIDER_SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyProviderSessionToken(token);
}

export async function getCurrentProvider(): Promise<CurrentProvider | null> {
  const providerId = await getCurrentProviderId();
  if (!providerId) return null;

  const provider = await prisma.serviceProvider.findUnique({ where: { id: providerId } });
  if (!provider) return null;

  return {
    id: provider.id,
    email: provider.email,
    displayName: provider.displayName,
    bio: provider.bio,
    photoUrl: provider.photoUrl,
  };
}
