/*
  Warnings:

  - A unique constraint covering the columns `[xendit_payment_session_id]` on the table `gift_orders` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "gift_orders" ADD COLUMN     "xendit_payment_session_id" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "gift_orders_xendit_payment_session_id_key" ON "gift_orders"("xendit_payment_session_id");
