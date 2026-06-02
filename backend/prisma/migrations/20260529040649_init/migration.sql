-- CreateTable
CREATE TABLE `roles` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(50) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `roles_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(100) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `role_id` INTEGER NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `laptops` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `tahun_pembelian` INTEGER NOT NULL,
    `merk` VARCHAR(100) NOT NULL,
    `model` VARCHAR(100) NOT NULL,
    `prosesor` VARCHAR(150) NOT NULL,
    `ram` VARCHAR(50) NOT NULL,
    `ssd` VARCHAR(50) NOT NULL,
    `sistem_operasi` VARCHAR(100) NOT NULL,
    `device_name` VARCHAR(100) NOT NULL,
    `antivirus` VARCHAR(100) NOT NULL,
    `user_saat_ini` VARCHAR(100) NULL,
    `status` ENUM('IN_USE', 'AVAILABLE', 'MAINTENANCE') NOT NULL DEFAULT 'AVAILABLE',
    `notes` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `laptop_histories` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `laptop_id` INTEGER NOT NULL,
    `nama_user` VARCHAR(100) NOT NULL,
    `tanggal_pemakaian` DATETIME(3) NOT NULL,
    `tanggal_pengembalian` DATETIME(3) NULL,
    `status` ENUM('ACTIVE', 'RETURNED') NOT NULL DEFAULT 'ACTIVE',
    `keterangan` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `laptop_histories` ADD CONSTRAINT `laptop_histories_laptop_id_fkey` FOREIGN KEY (`laptop_id`) REFERENCES `laptops`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
