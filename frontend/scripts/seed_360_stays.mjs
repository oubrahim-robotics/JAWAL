import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const host = await prisma.host.upsert({
  where: { email: "demo360@jowal.local" },
  update: {},
  create: { email: "demo360@jowal.local", passwordHash: await bcrypt.hash("demo-360-disabled", 10), displayName: "Jowal Collection", bio: "Curated demonstration stays featuring immersive 360-degree photography." },
});

const stays = [
  { title: "Riad Zellige Courtyard", description: "A restored Marrakech riad surrounding a peaceful tiled courtyard, with carved cedar rooms and a private plunge pool.", area: "Marrakech Medina", pricePerNight: 1450, capacity: 6, amenities: ["Courtyard", "Pool", "Breakfast", "Air conditioning"], panoramaUrl: "/panoramas/riad-marrakech-360.png" },
  { title: "Atlantic Blue Loft", description: "An airy Essaouira home with ocean views, blue shutters, natural textures and generous communal living space.", area: "Essaouira Medina", pricePerNight: 980, capacity: 4, amenities: ["Ocean view", "Fireplace", "Kitchen", "Wifi"], panoramaUrl: "/panoramas/essaouira-loft-360.png" },
  { title: "Chefchaouen Blue House", description: "A serene blue-washed guesthouse with a mountain-facing terrace and a traditional salon made for slow mornings.", area: "Chefchaouen", pricePerNight: 720, capacity: 3, amenities: ["Mountain view", "Terrace", "Breakfast", "Heating"], panoramaUrl: "/panoramas/chefchaouen-house-360.png" },
];

for (const stay of stays) {
  const existing = await prisma.stay.findFirst({ where: { hostId: host.id, title: stay.title } });
  const data = { ...stay, hostId: host.id, address: null, currency: "MAD", photoUrl: stay.panoramaUrl, ownershipDocumentUrl: null, status: "APPROVED" };
  if (existing) await prisma.stay.update({ where: { id: existing.id }, data }); else await prisma.stay.create({ data });
}
await prisma.$disconnect();
console.log(`Seeded ${stays.length} immersive stays.`);
