const prisma = require('../config/prisma');

const getByLaptop = async (req, res) => {
  try {
    const laptopId = parseInt(req.params.laptopId);
    const histories = await prisma.laptopHistory.findMany({
      where: { laptopId },
      orderBy: { tanggalPemakaian: 'desc' }
    });
    res.json({ data: histories });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getAll = async (req, res) => {
  try {
    const { namaUser, status, page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const where = {};
    if (namaUser) where.namaUser = { contains: namaUser };
    if (status) where.status = status;
    const [data, total] = await Promise.all([
      prisma.laptopHistory.findMany({
        where, skip, take: parseInt(limit),
        orderBy: { tanggalPemakaian: 'desc' },
        include: { laptop: { select: { id: true, merk: true, model: true, deviceName: true } } }
      }),
      prisma.laptopHistory.count({ where })
    ]);
    res.json({ data, pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

const create = async (req, res) => {
  try {
    const laptopId = parseInt(req.params.laptopId);
    const laptop = await prisma.laptop.findUnique({ where: { id: laptopId } });
    if (!laptop) return res.status(404).json({ message: 'Laptop tidak ditemukan.' });

    // Close any active history first
    await prisma.laptopHistory.updateMany({
      where: { laptopId, status: 'ACTIVE' },
      data: { status: 'RETURNED', tanggalPengembalian: new Date() }
    });

    const history = await prisma.laptopHistory.create({
      data: { ...req.body, laptopId, status: 'ACTIVE' }
    });

    // Update laptop current user and status
    await prisma.laptop.update({
      where: { id: laptopId },
      data: { userSaatIni: req.body.namaUser, status: 'IN_USE' }
    });

    res.status(201).json({ message: 'History berhasil ditambahkan', data: history });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const update = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const existing = await prisma.laptopHistory.findUnique({ where: { id }, include: { laptop: true } });
    if (!existing) return res.status(404).json({ message: 'History tidak ditemukan.' });

    const history = await prisma.laptopHistory.update({ where: { id }, data: req.body });

    // If marking as returned, update laptop
    if (req.body.status === 'RETURNED') {
      // Check if there's another active history
      const activeHistory = await prisma.laptopHistory.findFirst({
        where: { laptopId: existing.laptopId, status: 'ACTIVE', id: { not: id } }
      });
      if (!activeHistory) {
        await prisma.laptop.update({
          where: { id: existing.laptopId },
          data: { userSaatIni: null, status: 'AVAILABLE' }
        });
      }
    }

    res.json({ message: 'History berhasil diperbarui', data: history });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

const remove = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const existing = await prisma.laptopHistory.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: 'History tidak ditemukan.' });
    await prisma.laptopHistory.delete({ where: { id } });
    res.json({ message: 'History berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { getByLaptop, getAll, create, update, remove };
