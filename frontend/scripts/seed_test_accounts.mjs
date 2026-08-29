import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const passwordHash = await bcrypt.hash("password123", 10);

try {
  await prisma.user.upsert({
    where: { email: "tourist@jowal.com" },
    update: { passwordHash, displayName: "Test Tourist", banned: false },
    create: { email: "tourist@jowal.com", passwordHash, displayName: "Test Tourist" },
  });

  const guide = await prisma.guide.upsert({
    where: { email: "testguide@jowal.com" },
    update: { passwordHash, displayName: "Test Guide", bio: "Local Casablanca guide focused on history, architecture and food culture.", languages: ["English", "French", "Darija"], specialties: ["History", "Food tours", "Architecture"], area: "Casablanca (Medina & Downtown)", priceRange: "300 MAD / day", dailyRate: 300, currency: "MAD", status: "APPROVED", quizScore: 4, quizPassed: true },
    create: { email: "testguide@jowal.com", passwordHash, displayName: "Test Guide", bio: "Local Casablanca guide focused on history, architecture and food culture.", languages: ["English", "French", "Darija"], specialties: ["History", "Food tours", "Architecture"], area: "Casablanca (Medina & Downtown)", priceRange: "300 MAD / day", dailyRate: 300, currency: "MAD", status: "APPROVED", quizScore: 4, quizPassed: true },
  });

  const host = await prisma.host.upsert({
    where: { email: "testhost@jowal.com" },
    update: { passwordHash, displayName: "Test Host", bio: "Casablanca host offering a comfortable traditional stay." },
    create: { email: "testhost@jowal.com", passwordHash, displayName: "Test Host", bio: "Casablanca host offering a comfortable traditional stay." },
  });
  const existingStay = await prisma.stay.findFirst({ where: { hostId: host.id, title: "Riad Room Near the Medina" } });
  const stayData = { hostId: host.id, title: "Riad Room Near the Medina", description: "Cozy private room in a traditional riad, five minutes from the souk, breakfast included.", area: "Old Medina, Casablanca", address: "Old Medina", pricePerNight: 400, currency: "MAD", capacity: 3, amenities: ["Wifi", "Breakfast", "Air conditioning"], photoUrl: "/panoramas/riad-marrakech-360.png", panoramaUrl: "/panoramas/riad-marrakech-360.png", status: "APPROVED" };
  if (existingStay) await prisma.stay.update({ where: { id: existingStay.id }, data: stayData });
  else await prisma.stay.create({ data: stayData });

  const provider = await prisma.serviceProvider.upsert({
    where: { email: "testprovider@jowal.com" },
    update: { passwordHash, displayName: "Test Provider", bio: "Reliable local transport provider in Casablanca." },
    create: { email: "testprovider@jowal.com", passwordHash, displayName: "Test Provider", bio: "Reliable local transport provider in Casablanca." },
  });
  const existingService = await prisma.service.findFirst({ where: { providerId: provider.id, title: "Airport Transfer & City Driving" } });
  const serviceData = { providerId: provider.id, title: "Airport Transfer & City Driving", description: "Private airport transfers and comfortable city journeys with a trusted local driver.", category: "Driver", area: "Casablanca", price: 250, priceUnit: "job", currency: "MAD", status: "APPROVED" };
  if (existingService) await prisma.service.update({ where: { id: existingService.id }, data: serviceData });
  else await prisma.service.create({ data: serviceData });

  console.log("Seeded test tourist, guide, host, stay, provider and service.");
} finally {
  await prisma.$disconnect();
}
