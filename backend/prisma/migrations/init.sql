-- ================================================
-- Laptop Asset Management - Database Init Script
-- Jalankan di MySQL sebelum prisma migrate
-- ================================================

CREATE DATABASE IF NOT EXISTS laptop_asset_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE laptop_asset_db;

-- Tabel roles
CREATE TABLE IF NOT EXISTS roles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) UNIQUE NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabel users
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role_id INT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES roles(id)
);

-- Tabel laptops
CREATE TABLE IF NOT EXISTS laptops (
  id INT PRIMARY KEY AUTO_INCREMENT,
  tahun_pembelian INT NOT NULL,
  merk VARCHAR(100) NOT NULL,
  model VARCHAR(100) NOT NULL,
  prosesor VARCHAR(150),
  ram VARCHAR(50),
  ssd VARCHAR(50),
  sistem_operasi VARCHAR(100),
  device_name VARCHAR(100) NOT NULL,
  antivirus VARCHAR(100),
  user_saat_ini VARCHAR(100),
  status ENUM('IN_USE','AVAILABLE','MAINTENANCE') DEFAULT 'AVAILABLE',
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabel laptop_histories
CREATE TABLE IF NOT EXISTS laptop_histories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  laptop_id INT NOT NULL,
  nama_user VARCHAR(100) NOT NULL,
  tanggal_pemakaian DATETIME NOT NULL,
  tanggal_pengembalian DATETIME,
  status ENUM('ACTIVE','RETURNED') DEFAULT 'ACTIVE',
  keterangan TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (laptop_id) REFERENCES laptops(id) ON DELETE CASCADE
);

-- Seed roles default
INSERT IGNORE INTO roles (name) VALUES ('ADMIN'), ('STAFF');
