-- CreateTable
CREATE TABLE `master_air_quality_index` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(32) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `master_air_quality_index_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `master_parameter` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(32) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `unit` VARCHAR(32) NOT NULL,
    `averaging_time` INTEGER NULL,
    `type` ENUM('POLLUTANT', 'ENVIRONMENT') NOT NULL,
    `is_indexable` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `master_parameter_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `master_device` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `index_id` INTEGER NOT NULL,
    `code` VARCHAR(64) NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `location` VARCHAR(255) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `master_device_code_key`(`code`),
    INDEX `master_device_index_id_idx`(`index_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `master_sensor` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `device_id` INTEGER NOT NULL,
    `parameter_id` INTEGER NOT NULL,
    `channel_code` VARCHAR(32) NOT NULL,
    `serial_number` VARCHAR(64) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `master_sensor_device_id_idx`(`device_id`),
    INDEX `master_sensor_parameter_id_idx`(`parameter_id`),
    UNIQUE INDEX `master_sensor_device_id_parameter_id_key`(`device_id`, `parameter_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `master_air_quality_index_range` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `index_id` INTEGER NOT NULL,
    `i_low` INTEGER NOT NULL,
    `i_high` INTEGER NOT NULL,
    `category` VARCHAR(50) NOT NULL,
    `color` VARCHAR(7) NOT NULL,
    `description` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `master_air_quality_index_range_index_id_idx`(`index_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `master_parameter_breakpoint` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `parameter_id` INTEGER NOT NULL,
    `index_range_id` INTEGER NOT NULL,
    `c_low` DECIMAL(10, 4) NOT NULL,
    `c_high` DECIMAL(10, 4) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `master_parameter_breakpoint_parameter_id_idx`(`parameter_id`),
    INDEX `master_parameter_breakpoint_index_range_id_idx`(`index_range_id`),
    UNIQUE INDEX `master_parameter_breakpoint_parameter_id_index_range_id_key`(`parameter_id`, `index_range_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `transaction_air_quality_raw` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `sensor_id` INTEGER NOT NULL,
    `value` DECIMAL(10, 4) NOT NULL,
    `measured_at` DATETIME(3) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `transaction_air_quality_raw_sensor_id_measured_at_idx`(`sensor_id`, `measured_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `transaction_air_quality_index_parameter` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `index_id` INTEGER NOT NULL,
    `sensor_id` INTEGER NOT NULL,
    `raw_value` DECIMAL(10, 4) NOT NULL,
    `index_value` INTEGER NOT NULL,
    `category` VARCHAR(50) NOT NULL,
    `measured_at` DATETIME(3) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `transaction_air_quality_index_parameter_sensor_id_measured_a_idx`(`sensor_id`, `measured_at`),
    UNIQUE INDEX `transaction_air_quality_index_parameter_index_id_sensor_id_m_key`(`index_id`, `sensor_id`, `measured_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `transaction_air_quality_index_final` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `index_id` INTEGER NOT NULL,
    `device_id` INTEGER NOT NULL,
    `dominant_pollutant_id` INTEGER NOT NULL,
    `index_value` INTEGER NOT NULL,
    `category` VARCHAR(50) NOT NULL,
    `measured_at` DATETIME(3) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `transaction_air_quality_index_final_device_id_measured_at_idx`(`device_id`, `measured_at`),
    UNIQUE INDEX `transaction_air_quality_index_final_device_id_measured_at_key`(`device_id`, `measured_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `master_device` ADD CONSTRAINT `master_device_index_id_fkey` FOREIGN KEY (`index_id`) REFERENCES `master_air_quality_index`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `master_sensor` ADD CONSTRAINT `master_sensor_device_id_fkey` FOREIGN KEY (`device_id`) REFERENCES `master_device`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `master_sensor` ADD CONSTRAINT `master_sensor_parameter_id_fkey` FOREIGN KEY (`parameter_id`) REFERENCES `master_parameter`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `master_air_quality_index_range` ADD CONSTRAINT `master_air_quality_index_range_index_id_fkey` FOREIGN KEY (`index_id`) REFERENCES `master_air_quality_index`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `master_parameter_breakpoint` ADD CONSTRAINT `master_parameter_breakpoint_parameter_id_fkey` FOREIGN KEY (`parameter_id`) REFERENCES `master_parameter`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `master_parameter_breakpoint` ADD CONSTRAINT `master_parameter_breakpoint_index_range_id_fkey` FOREIGN KEY (`index_range_id`) REFERENCES `master_air_quality_index_range`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `transaction_air_quality_raw` ADD CONSTRAINT `transaction_air_quality_raw_sensor_id_fkey` FOREIGN KEY (`sensor_id`) REFERENCES `master_sensor`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `transaction_air_quality_index_parameter` ADD CONSTRAINT `transaction_air_quality_index_parameter_index_id_fkey` FOREIGN KEY (`index_id`) REFERENCES `master_air_quality_index`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `transaction_air_quality_index_parameter` ADD CONSTRAINT `transaction_air_quality_index_parameter_sensor_id_fkey` FOREIGN KEY (`sensor_id`) REFERENCES `master_sensor`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `transaction_air_quality_index_final` ADD CONSTRAINT `transaction_air_quality_index_final_index_id_fkey` FOREIGN KEY (`index_id`) REFERENCES `master_air_quality_index`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `transaction_air_quality_index_final` ADD CONSTRAINT `transaction_air_quality_index_final_device_id_fkey` FOREIGN KEY (`device_id`) REFERENCES `master_device`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `transaction_air_quality_index_final` ADD CONSTRAINT `transaction_air_quality_index_final_dominant_pollutant_id_fkey` FOREIGN KEY (`dominant_pollutant_id`) REFERENCES `master_parameter`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
