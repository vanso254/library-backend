/*
  Warnings:

  - A unique constraint covering the columns `[email]` on the table `Publisher` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[website]` on the table `Publisher` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `Publisher` ADD COLUMN `website` VARCHAR(255) NULL,
    MODIFY `email` VARCHAR(255) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Publisher_email_key` ON `Publisher`(`email`);

-- CreateIndex
CREATE UNIQUE INDEX `Publisher_website_key` ON `Publisher`(`website`);
