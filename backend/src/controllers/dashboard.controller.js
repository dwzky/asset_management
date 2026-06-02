const prisma = require('../config/prisma');

const getStats = async (req, res) => {
  try {
    const [totalLaptop, totalInUse, totalAvailable, totalMaintenance, activeHistories, merkStats, osStats, antivirusStats] = await Promise.all([
      prisma.laptop.count(),
      prisma.laptop.count({ where: { status: 'IN_USE' } }),
      prisma.laptop.count({ where: { status: 'AVAILABLE' } }),
      prisma.laptop.count({ where: { status: 'MAINTENANCE' } }),
      prisma.laptopHistory.findMany({ where: { status: 'ACTIVE' }, select: { namaUser: true } }),
      prisma.laptop.groupBy({ by: ['merk'], _count: { id: true }, orderBy: { _count: { id: 'desc' } }, take: 8 }),
      prisma.laptop.groupBy({ by: ['sistemOperasi'], _count: { id: true } }),
      prisma.laptop.groupBy({ by: ['antivirus'], _count: { id: true } })
    ]);

    const uniqueUsers = [...new Set(activeHistories.map(h => h.namaUser))];

    res.json({
      summary: { totalLaptop, totalInUse, totalAvailable, totalMaintenance, totalActiveUsers: uniqueUsers.length },
      merkStats: merkStats.map(m => ({ name: m.merk, value: m._count.id })),
      osStats: osStats.map(o => ({ name: o.sistemOperasi, value: o._count.id })),
      antivirusStats: antivirusStats.map(a => ({ name: a.antivirus, value: a._count.id }))
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { getStats };
