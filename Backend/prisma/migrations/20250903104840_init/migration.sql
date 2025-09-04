-- CreateTable
CREATE TABLE `WeatherSearch` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `query` VARCHAR(191) NOT NULL,
    `units` VARCHAR(191) NOT NULL DEFAULT 'metric',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `WeatherSearch_query_createdAt_idx`(`query`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `WeatherSnapshot` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `searchId` INTEGER NOT NULL,
    `city` VARCHAR(191) NOT NULL,
    `country` VARCHAR(191) NULL,
    `lat` DOUBLE NULL,
    `lon` DOUBLE NULL,
    `temp` DOUBLE NULL,
    `feelsLike` DOUBLE NULL,
    `humidity` INTEGER NULL,
    `weather` VARCHAR(191) NULL,
    `description` VARCHAR(191) NULL,
    `windSpeed` DOUBLE NULL,
    `raw` JSON NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `WeatherSnapshot_searchId_createdAt_idx`(`searchId`, `createdAt`),
    INDEX `WeatherSnapshot_city_createdAt_idx`(`city`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `WeatherSnapshot` ADD CONSTRAINT `WeatherSnapshot_searchId_fkey` FOREIGN KEY (`searchId`) REFERENCES `WeatherSearch`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
