/// <reference types="node" />
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.record.deleteMany({});
  await prisma.user.deleteMany({});

  const passwordHash = await bcrypt.hash('password123', 10);

  // Create Users
  const admin = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      name: 'Admin User',
      passwordHash,
      role: 'ADMIN',
    },
  });

  const analyst = await prisma.user.create({
    data: {
      email: 'analyst@example.com',
      name: 'Analyst User',
      passwordHash,
      role: 'ANALYST',
    },
  });

  console.log('Users created:', { admin: admin.email, analyst: analyst.email });

  // Create sample records
  await prisma.record.createMany({
    data: [
      { amount: 5000, type: 'INCOME', category: 'Salary', notes: 'Monthly income', userId: admin.id },
      { amount: 1500, type: 'INCOME', category: 'Freelance', notes: 'Logo design', userId: analyst.id },
      { amount: 50, type: 'EXPENSE', category: 'Food', notes: 'Lunch', userId: admin.id },
      { amount: 200, type: 'EXPENSE', category: 'Rent', notes: 'Office space', userId: analyst.id },
      { amount: 30, type: 'EXPENSE', category: 'Travel', notes: 'Uber', userId: admin.id },
    ],
  });

  console.log('Sample records created.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
