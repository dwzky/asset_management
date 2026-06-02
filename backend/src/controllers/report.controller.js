const prisma = require('../config/prisma');

const allAssets = async (req, res) => {
  try {
    const { status, merk, tahunPembelian } = req.query;
    const where = {};
    if (status) where.status = status;
    if (merk) where.merk = merk;
    if (tahunPembelian) where.tahunPembelian = parseInt(tahunPembelian);
    const laptops = await prisma.laptop.findMany({
      where, orderBy: [{ merk: 'asc' }, { tahunPembelian: 'desc' }],
      include: { histories: { where: { status: 'ACTIVE' }, take: 1 } }
    });
    res.json({ data: laptops, total: laptops.length });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

const byUser = async (req, res) => {
  try {
    const { namaUser } = req.query;
    const where = namaUser ? { namaUser: { contains: namaUser } } : {};
    const histories = await prisma.laptopHistory.findMany({
      where, orderBy: { tanggalPemakaian: 'desc' },
      include: { laptop: true }
    });
    res.json({ data: histories, total: histories.length });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

const activeUsage = async (req, res) => {
  try {
    const laptops = await prisma.laptop.findMany({
      where: { status: 'IN_USE' },
      include: { histories: { where: { status: 'ACTIVE' }, orderBy: { tanggalPemakaian: 'desc' }, take: 1 } }
    });
    res.json({ data: laptops, total: laptops.length });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

const historyReport = async (req, res) => {
  try {
    const { namaUser, laptopId, status, startDate, endDate } = req.query;
    const where = {};
    if (namaUser) where.namaUser = { contains: namaUser };
    if (laptopId) where.laptopId = parseInt(laptopId);
    if (status) where.status = status;
    if (startDate || endDate) {
      where.tanggalPemakaian = {};
      if (startDate) where.tanggalPemakaian.gte = new Date(startDate);
      if (endDate) where.tanggalPemakaian.lte = new Date(endDate);
    }
    const histories = await prisma.laptopHistory.findMany({
      where, orderBy: { tanggalPemakaian: 'desc' },
      include: { laptop: { select: { merk: true, model: true, deviceName: true } } }
    });
    res.json({ data: histories, total: histories.length });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { allAssets, byUser, activeUsage, historyReport };
