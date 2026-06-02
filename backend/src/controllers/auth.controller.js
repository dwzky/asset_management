const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true }
    });
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Email atau password salah.' });
    }
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Email atau password salah.' });
    }
    const token = generateToken(user.id);
    const { password: _, ...userWithoutPassword } = user;
    res.json({
      message: 'Login berhasil',
      token,
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const register = async (req, res) => {
  try {
    const { name, email, password, roleId } = req.body;
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ message: 'Email sudah terdaftar.' });
    }
    const hashedPassword = await bcrypt.hash(password, 12);
    const role = await prisma.role.findUnique({ where: { id: roleId || 2 } });
    if (!role) {
      return res.status(400).json({ message: 'Role tidak ditemukan.' });
    }
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, roleId: roleId || 2 },
      include: { role: true }
    });
    const { password: _, ...userWithoutPassword } = user;
    res.status(201).json({ message: 'User berhasil dibuat', user: userWithoutPassword });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

const getProfile = async (req, res) => {
  const { password: _, ...userWithoutPassword } = req.user;
  res.json({ user: userWithoutPassword });
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const isValid = await bcrypt.compare(currentPassword, req.user.password);
    if (!isValid) {
      return res.status(400).json({ message: 'Password lama salah.' });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: req.user.id },
      data: { password: hashedPassword }
    });
    res.json({ message: 'Password berhasil diubah.' });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { login, register, getProfile, changePassword };
