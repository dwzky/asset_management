const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');

const getAll = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, isActive: true, roleId: true, role: true, createdAt: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ data: users });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

const update = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, email, isActive, roleId } = req.body;
    const user = await prisma.user.update({
      where: { id },
      data: { name, email, isActive, roleId },
      select: { id: true, name: true, email: true, isActive: true, role: true }
    });
    res.json({ message: 'User berhasil diperbarui', data: user });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

const remove = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (id === req.user.id) {
      return res.status(400).json({ message: 'Tidak bisa menghapus akun sendiri.' });
    }
    await prisma.user.delete({ where: { id } });
    res.json({ message: 'User berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getRoles = async (req, res) => {
  try {
    const roles = await prisma.role.findMany();
    res.json({ data: roles });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { getAll, update, remove, getRoles };
