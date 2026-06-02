const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Create roles
  await prisma.role.upsert({ where: { name: 'ADMIN' }, update: {}, create: { name: 'ADMIN' } });
  await prisma.role.upsert({ where: { name: 'STAFF' }, update: {}, create: { name: 'STAFF' } });

  const adminRole = await prisma.role.findUnique({ where: { name: 'ADMIN' } });
  const staffRole = await prisma.role.findUnique({ where: { name: 'STAFF' } });

  // Create users
  const adminPassword = await bcrypt.hash('admin123', 12);
  const staffPassword = await bcrypt.hash('staff123', 12);

  await prisma.user.upsert({
    where: { email: 'admin@company.com' },
    update: {},
    create: { name: 'Administrator', email: 'admin@company.com', password: adminPassword, roleId: adminRole.id }
  });
  await prisma.user.upsert({
    where: { email: 'staff@company.com' },
    update: {},
    create: { name: 'Staff User', email: 'staff@company.com', password: staffPassword, roleId: staffRole.id }
  });

  // Create laptops with dummy data
  const laptopsData = [
    { tahunPembelian: 2024, merk: 'Lenovo', model: 'Yoga 7i', prosesor: 'Intel Core i7 Gen 12', ram: '16GB', ssd: '512GB', sistemOperasi: 'Windows 11', deviceName: 'Whezky', antivirus: 'Kaspersky', userSaatIni: 'Rizky', status: 'IN_USE' },
    { tahunPembelian: 2023, merk: 'Dell', model: 'XPS 15', prosesor: 'Intel Core i9 Gen 13', ram: '32GB', ssd: '1TB', sistemOperasi: 'Windows 11', deviceName: 'DellXPS-01', antivirus: 'Windows Defender', userSaatIni: 'Linda', status: 'IN_USE' },
    { tahunPembelian: 2023, merk: 'Apple', model: 'MacBook Pro M2', prosesor: 'Apple M2 Pro', ram: '16GB', ssd: '512GB', sistemOperasi: 'macOS Ventura', deviceName: 'MBP-Finance', antivirus: 'Malwarebytes', userSaatIni: null, status: 'AVAILABLE' },
    { tahunPembelian: 2022, merk: 'HP', model: 'EliteBook 840', prosesor: 'Intel Core i5 Gen 11', ram: '8GB', ssd: '256GB', sistemOperasi: 'Windows 10', deviceName: 'HP-IT-03', antivirus: 'Avast', userSaatIni: 'Budi', status: 'IN_USE' },
    { tahunPembelian: 2024, merk: 'Asus', model: 'VivoBook 15', prosesor: 'AMD Ryzen 7 7730U', ram: '16GB', ssd: '512GB', sistemOperasi: 'Windows 11', deviceName: 'Asus-HR-01', antivirus: 'Kaspersky', userSaatIni: null, status: 'AVAILABLE' },
    { tahunPembelian: 2022, merk: 'Lenovo', model: 'ThinkPad X1', prosesor: 'Intel Core i7 Gen 11', ram: '16GB', ssd: '512GB', sistemOperasi: 'Windows 11', deviceName: 'TP-X1-Admin', antivirus: 'ESET', userSaatIni: null, status: 'MAINTENANCE' },
    { tahunPembelian: 2023, merk: 'Dell', model: 'Latitude 5540', prosesor: 'Intel Core i5 Gen 13', ram: '8GB', ssd: '256GB', sistemOperasi: 'Windows 11', deviceName: 'Dell-Sales-02', antivirus: 'Windows Defender', userSaatIni: 'Sari', status: 'IN_USE' },
    { tahunPembelian: 2024, merk: 'Microsoft', model: 'Surface Pro 9', prosesor: 'Intel Core i7 Gen 12', ram: '16GB', ssd: '256GB', sistemOperasi: 'Windows 11', deviceName: 'Surface-Mgr', antivirus: 'Kaspersky', userSaatIni: 'Ahmad', status: 'IN_USE' },
    { tahunPembelian: 2021, merk: 'HP', model: 'ProBook 450', prosesor: 'Intel Core i5 Gen 10', ram: '8GB', ssd: '256GB', sistemOperasi: 'Windows 10', deviceName: 'HP-Old-01', antivirus: 'Avast', userSaatIni: null, status: 'AVAILABLE' },
    { tahunPembelian: 2023, merk: 'Asus', model: 'ExpertBook B9', prosesor: 'Intel Core i7 Gen 13', ram: '32GB', ssd: '1TB', sistemOperasi: 'Windows 11', deviceName: 'Asus-Exec-01', antivirus: 'ESET', userSaatIni: 'Dewi', status: 'IN_USE' }
  ];

  const laptops = [];
  for (const data of laptopsData) {
    const laptop = await prisma.laptop.create({ data });
    laptops.push(laptop);
  }

  // Create histories
  const historiesData = [
    { laptopId: laptops[0].id, namaUser: 'Linda', tanggalPemakaian: new Date('2025-01-01'), tanggalPengembalian: new Date('2025-12-12'), status: 'RETURNED' },
    { laptopId: laptops[0].id, namaUser: 'Rizky', tanggalPemakaian: new Date('2026-01-01'), tanggalPengembalian: null, status: 'ACTIVE' },
    { laptopId: laptops[1].id, namaUser: 'Budi', tanggalPemakaian: new Date('2024-06-01'), tanggalPengembalian: new Date('2024-12-31'), status: 'RETURNED' },
    { laptopId: laptops[1].id, namaUser: 'Linda', tanggalPemakaian: new Date('2025-01-15'), tanggalPengembalian: null, status: 'ACTIVE' },
    { laptopId: laptops[3].id, namaUser: 'Ahmad', tanggalPemakaian: new Date('2023-03-01'), tanggalPengembalian: new Date('2024-02-28'), status: 'RETURNED' },
    { laptopId: laptops[3].id, namaUser: 'Budi', tanggalPemakaian: new Date('2024-03-01'), tanggalPengembalian: null, status: 'ACTIVE' },
    { laptopId: laptops[6].id, namaUser: 'Sari', tanggalPemakaian: new Date('2025-03-01'), tanggalPengembalian: null, status: 'ACTIVE' },
    { laptopId: laptops[7].id, namaUser: 'Dewi', tanggalPemakaian: new Date('2024-05-01'), tanggalPengembalian: new Date('2024-10-01'), status: 'RETURNED' },
    { laptopId: laptops[7].id, namaUser: 'Ahmad', tanggalPemakaian: new Date('2025-02-01'), tanggalPengembalian: null, status: 'ACTIVE' },
    { laptopId: laptops[9].id, namaUser: 'Sari', tanggalPemakaian: new Date('2024-01-01'), tanggalPengembalian: new Date('2024-12-31'), status: 'RETURNED' },
    { laptopId: laptops[9].id, namaUser: 'Dewi', tanggalPemakaian: new Date('2025-01-01'), tanggalPengembalian: null, status: 'ACTIVE' }
  ];

  for (const data of historiesData) {
    await prisma.laptopHistory.create({ data });
  }

  console.log('✅ Seed completed!');
  console.log('📧 Admin: admin@company.com / admin123');
  console.log('📧 Staff: staff@company.com / staff123');
}

main().catch(console.error).finally(() => prisma.$disconnect());
