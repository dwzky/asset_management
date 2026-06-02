const prisma = require('../config/prisma');

const getAll = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, merk, status, tahunPembelian, userSaatIni } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const where = {};
    if (search) {
      where.OR = [
        { merk: { contains: search } },
        { model: { contains: search } },
        { deviceName: { contains: search } },
        { userSaatIni: { contains: search } },
        { prosesor: { contains: search } }
      ];
    }
    if (merk) where.merk = { contains: merk };
    if (status) where.status = status;
    if (tahunPembelian) where.tahunPembelian = parseInt(tahunPembelian);
    if (userSaatIni) where.userSaatIni = { contains: userSaatIni };

    const [laptops, total] = await Promise.all([
      prisma.laptop.findMany({
        where, skip, take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: { histories: { orderBy: { tanggalPemakaian: 'desc' }, take: 1 } }
      }),
      prisma.laptop.count({ where })
    ]);
    res.json({
      data: laptops,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / parseInt(limit)) }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getById = async (req, res) => {
  try {
    const laptop = await prisma.laptop.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { histories: { orderBy: { tanggalPemakaian: 'desc' } } }
    });
    if (!laptop) return res.status(404).json({ message: 'Laptop tidak ditemukan.' });
    res.json({ data: laptop });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

const create = async (req, res) => {
  try {
    const laptop = await prisma.laptop.create({ data: req.body });
    res.status(201).json({ message: 'Laptop berhasil ditambahkan', data: laptop });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const update = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const existing = await prisma.laptop.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: 'Laptop tidak ditemukan.' });

    const {
      tahunPembelian, bulanPembelian, merk, model, prosesor,
      ram, ssd, sistemOperasi, deviceName,
      antivirus, userSaatIni, status, notes
    } = req.body;

    const laptop = await prisma.laptop.update({
      where: { id },
      data: {
        tahunPembelian: parseInt(tahunPembelian),
        bulanPembelian: parseInt(bulanPembelian) || 1,
        merk, model, prosesor, ram, ssd,
        sistemOperasi, deviceName, antivirus,
        userSaatIni: userSaatIni || null,
        status, notes
      }
    });

    res.json({ message: 'Laptop berhasil diperbarui', data: laptop });
  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const remove = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const existing = await prisma.laptop.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: 'Laptop tidak ditemukan.' });
    await prisma.laptop.delete({ where: { id } });
    res.json({ message: 'Laptop berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getStats = async (req, res) => {
  try {
    const [merkStats, osStats, antivirusStats, statusStats] = await Promise.all([
      prisma.laptop.groupBy({ by: ['merk'], _count: { id: true }, orderBy: { _count: { id: 'desc' } } }),
      prisma.laptop.groupBy({ by: ['sistemOperasi'], _count: { id: true } }),
      prisma.laptop.groupBy({ by: ['antivirus'], _count: { id: true } }),
      prisma.laptop.groupBy({ by: ['status'], _count: { id: true } })
    ]);
    res.json({ merkStats, osStats, antivirusStats, statusStats });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

const bulkCreate = async (req, res) => {
  try {
    const laptopsData = req.body;
    if (!Array.isArray(laptopsData) || laptopsData.length === 0) {
      return res.status(400).json({ message: 'Data tidak valid atau kosong.' });
    }

    const results = await prisma.$transaction(async (tx) => {
      const createdLaptops = [];
      for (const item of laptopsData) {
        const {
          tahunPembelian,
          bulanPembelian,
          merk,
          model,
          prosesor,
          ram,
          ssd,
          sistemOperasi,
          deviceName,
          antivirus,
          userSaatIni,
          status,
          notes
        } = item;

        const laptop = await tx.laptop.create({
          data: {
            tahunPembelian: parseInt(tahunPembelian) || new Date().getFullYear(),
            bulanPembelian: parseInt(bulanPembelian) || 1,
            merk: merk || '',
            model: model || '',
            prosesor: prosesor || '',
            ram: ram || '',
            ssd: ssd || '',
            sistemOperasi: sistemOperasi || '',
            deviceName: deviceName || '',
            antivirus: antivirus || '',
            userSaatIni: userSaatIni || null,
            status: status || 'AVAILABLE',
            notes: notes || ''
          }
        });

        // If userSaatIni is provided, automatically create active history entry
        if (userSaatIni && userSaatIni.trim() !== '') {
          await tx.laptopHistory.create({
            data: {
              laptopId: laptop.id,
              namaUser: userSaatIni.trim(),
              tanggalPemakaian: new Date(),
              status: 'ACTIVE',
              keterangan: 'Diimpor via Excel'
            }
          });
        }
        createdLaptops.push(laptop);
      }
      return createdLaptops;
    });

    res.status(201).json({
      message: `${results.length} laptop berhasil diimpor`,
      data: results
    });
  } catch (error) {
    console.error('Bulk create error:', error);
    res.status(500).json({ message: 'Gagal mengimpor data laptop. Periksa kembali struktur data Anda.' });
  }
};

module.exports = { getAll, getById, create, update, remove, getStats, bulkCreate };


