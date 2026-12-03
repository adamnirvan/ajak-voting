-- CreateEnum
CREATE TYPE "ArenaStatus" AS ENUM ('DRAFT', 'UPCOMING', 'LIVE', 'ENDED');

-- CreateEnum
CREATE TYPE "GiftOrderStatus" AS ENUM ('PENDING', 'PAID', 'EXPIRED', 'FAILED');

-- CreateTable
CREATE TABLE "profiles" (
    "id" UUID NOT NULL,
    "full_name" TEXT,
    "avatar_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "arenas" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "banner_url" TEXT,
    "status" "ArenaStatus" NOT NULL DEFAULT 'DRAFT',
    "start_at" TIMESTAMPTZ(6),
    "end_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "arenas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidates" (
    "id" UUID NOT NULL,
    "arena_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "photo_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "candidates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gifts" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "image_url" TEXT,
    "price" INTEGER NOT NULL,
    "vote_value" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "gifts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gift_orders" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "candidate_id" UUID NOT NULL,
    "reference_id" TEXT NOT NULL,
    "xendit_payment_request_id" TEXT,
    "xendit_payment_id" TEXT,
    "checkout_url" TEXT,
    "total_amount" INTEGER NOT NULL,
    "total_votes" INTEGER NOT NULL,
    "status" "GiftOrderStatus" NOT NULL DEFAULT 'PENDING',
    "paid_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "gift_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gift_order_items" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "gift_id" UUID NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unit_price" INTEGER NOT NULL,
    "unit_vote_value" INTEGER NOT NULL,
    "subtotal" INTEGER NOT NULL,
    "total_votes" INTEGER NOT NULL,

    CONSTRAINT "gift_order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "webhook_events" (
    "id" UUID NOT NULL,
    "provider_event_key" TEXT NOT NULL,
    "event_type" TEXT NOT NULL,
    "payment_id" TEXT NOT NULL,
    "received_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processed_at" TIMESTAMP(3),

    CONSTRAINT "webhook_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "candidates_arena_id_idx" ON "candidates"("arena_id");

-- CreateIndex
CREATE UNIQUE INDEX "gift_orders_reference_id_key" ON "gift_orders"("reference_id");

-- CreateIndex
CREATE UNIQUE INDEX "gift_orders_xendit_payment_request_id_key" ON "gift_orders"("xendit_payment_request_id");

-- CreateIndex
CREATE UNIQUE INDEX "gift_orders_xendit_payment_id_key" ON "gift_orders"("xendit_payment_id");

-- CreateIndex
CREATE INDEX "gift_orders_candidate_id_status_idx" ON "gift_orders"("candidate_id", "status");

-- CreateIndex
CREATE INDEX "gift_orders_user_id_created_at_idx" ON "gift_orders"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "gift_order_items_order_id_idx" ON "gift_order_items"("order_id");

-- CreateIndex
CREATE UNIQUE INDEX "webhook_events_provider_event_key_key" ON "webhook_events"("provider_event_key");

-- AddForeignKey
ALTER TABLE "candidates" ADD CONSTRAINT "candidates_arena_id_fkey" FOREIGN KEY ("arena_id") REFERENCES "arenas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gift_orders" ADD CONSTRAINT "gift_orders_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gift_orders" ADD CONSTRAINT "gift_orders_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gift_order_items" ADD CONSTRAINT "gift_order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "gift_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gift_order_items" ADD CONSTRAINT "gift_order_items_gift_id_fkey" FOREIGN KEY ("gift_id") REFERENCES "gifts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
