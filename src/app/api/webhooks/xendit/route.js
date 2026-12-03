
import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/prisma";

function verifyWebhookToken(request) {
  const expectedToken = process.env.XENDIT_WEBHOOK_TOKEN;
  const receivedToken = request.headers.get("x-callback-token");

  if (!expectedToken || !receivedToken) return false;

  const expected = Buffer.from(expectedToken);
  const received = Buffer.from(receivedToken);

  return (
    expected.length === received.length &&
    timingSafeEqual(expected, received)
  );
}

export async function POST(request) {
  try {
    // 1. Verifikasi webhook
    if (!verifyWebhookToken(request)) {
      return NextResponse.json(
        { success: false, message: "Unauthorized webhook." },
        { status: 401 }
      );
    }

    // 2. Baca payload
    const payload = await request.json();
    const { event, data } = payload;

    if (!event || !data) {
      return NextResponse.json(
        { success: false, message: "Invalid webhook payload." },
        { status: 400 }
      );
    }

    // 3. Payment Session Completed
    if (event === "payment_session.completed") {
      return NextResponse.json({
        success: true,
        message: "Checkout completed. Waiting for payment confirmation.",
      });
    }

    // 4. Payment Session Expired
    if (event === "payment_session.expired") {
      const paymentSessionId = data.payment_session_id || data.id;
      const referenceId = data.reference_id;

      if (!paymentSessionId || !referenceId) {
        return NextResponse.json(
          { success: false, message: "Session data tidak lengkap." },
          { status: 400 }
        );
      }

      const order = await prisma.giftOrder.findFirst({
        where: {
          referenceId,
          xenditPaymentSessionId: paymentSessionId,
        },
      });

      if (!order) {
        return NextResponse.json({
          success: true,
          message: "Order tidak ditemukan. Event diabaikan.",
        });
      }

      await prisma.$transaction(async (tx) => {
        await tx.webhookEvent.create({
          data: {
            providerEventKey: `payment_session.expired:${paymentSessionId}`,
            eventType: event,
            paymentId: paymentSessionId,
            processedAt: new Date(),
          },
        });

        // Hanya order PENDING yang boleh menjadi EXPIRED.
        await tx.giftOrder.updateMany({
          where: {
            id: order.id,
            status: "PENDING",
          },
          data: {
            status: "EXPIRED",
          },
        });
      });

      return NextResponse.json({
        success: true,
        message: "Payment Session expired processed.",
      });
    }

    // 5. Payment Failure
    if (event === "payment.failure") {
      const {
        payment_id: paymentId,
        reference_id: referenceId,
        payment_request_id: paymentRequestId,
        request_amount: amount,
        currency,
        type,
        status,
      } = data;

      if (!paymentId || !referenceId || !paymentRequestId) {
        return NextResponse.json(
          { success: false, message: "Payment failure data tidak lengkap." },
          { status: 400 }
        );
      }

      if (
        status !== "FAILED" ||
        currency !== "IDR" ||
        type !== "PAY" ||
        !Number.isSafeInteger(amount)
      ) {
        return NextResponse.json(
          { success: false, message: "Data payment failure tidak valid." },
          { status: 400 }
        );
      }

      const order = await prisma.giftOrder.findUnique({
        where: { referenceId },
      });

      if (!order) {
        return NextResponse.json({
          success: true,
          message: "Order tidak ditemukan. Event diabaikan.",
        });
      }

      if (amount !== order.totalAmount) {
        return NextResponse.json(
          { success: false, message: "Nominal pembayaran tidak cocok." },
          { status: 400 }
        );
      }

      // Catat percobaan pembayaran yang gagal.
      // Jangan ubah status order menjadi FAILED karena pengguna
      // masih mungkin mencoba membayar kembali dalam sesi yang sama.
      await prisma.webhookEvent.create({
        data: {
          providerEventKey: `payment.failure:${paymentId}`,
          eventType: event,
          paymentId,
          processedAt: new Date(),
        },
      });

      return NextResponse.json({
        success: true,
        message: "Payment failure recorded. Order remains pending.",
        data: {
          referenceId,
          paymentId,
          status: order.status,
        },
      });
    }

    // 6. Payment Capture (Pembayaran Berhasil)
    if (event === "payment.capture") {
      const {
        payment_id: paymentId,
        reference_id: referenceId,
        payment_request_id: paymentRequestId,
        request_amount: amount,
        currency,
        type,
        status,
        captures,
      } = data;

      if (!paymentId || !referenceId) {
        return NextResponse.json(
          { success: false, message: "Payment data tidak lengkap." },
          { status: 400 }
        );
      }

      if (status !== "SUCCEEDED") {
        return NextResponse.json({
          success: true,
          message: "Payment belum berhasil. Event diabaikan.",
        });
      }

      if (currency !== "IDR" || type !== "PAY") {
        return NextResponse.json(
          { success: false, message: "Jenis pembayaran tidak valid." },
          { status: 400 }
        );
      }

      const capturedAmount = Array.isArray(captures)
        ? captures.reduce(
            (total, capture) =>
              total + Number(capture.capture_amount || 0),
            0
          )
        : 0;

      if (
        !Number.isSafeInteger(amount) ||
        !Number.isSafeInteger(capturedAmount) ||
        amount !== capturedAmount
      ) {
        return NextResponse.json(
          { success: false, message: "Nominal capture tidak valid." },
          { status: 400 }
        );
      }

      const order = await prisma.giftOrder.findUnique({
        where: { referenceId },
      });

      if (!order) {
        return NextResponse.json({
          success: true,
          message: "No matching order. Event acknowledged.",
        });
      }

      if (amount !== order.totalAmount) {
        return NextResponse.json(
          { success: false, message: "Nominal pembayaran tidak cocok." },
          { status: 400 }
        );
      }

      await prisma.$transaction(async (tx) => {
        // Lock order untuk mencegah dua pembayaran diproses bersamaan.
        const lockedOrders = await tx.$queryRaw`
          SELECT id, status, xendit_payment_id
          FROM gift_orders
          WHERE id = ${order.id}::uuid
          FOR UPDATE
        `;

        const lockedOrder = lockedOrders[0];

        if (!lockedOrder) {
          throw new Error("ORDER_NOT_FOUND");
        }

        // Order PAID tidak boleh dibayar ulang.
        if (lockedOrder.status === "PAID") {
          if (lockedOrder.xendit_payment_id !== paymentId) {
            throw new Error("DUPLICATE_PAYMENT");
          }

          return;
        }

        // Simpan event pembayaran berhasil.
        await tx.webhookEvent.create({
          data: {
            providerEventKey: `payment.capture:${paymentId}`,
            eventType: event,
            paymentId,
            processedAt: new Date(),
          },
        });

        await tx.giftOrder.update({
          where: { id: order.id },
          data: {
            status: "PAID",
            paidAt: new Date(),
            xenditPaymentId: paymentId,
            ...(paymentRequestId
              ? { xenditPaymentRequestId: paymentRequestId }
              : {}),
          },
        });
      });

      return NextResponse.json({
        success: true,
        message: "Payment berhasil diverifikasi.",
        data: {
          referenceId,
          paymentId,
          amount,
          status: "PAID",
        },
      });
    }

    // 7. Event lainnya tidak diproses
    return NextResponse.json({
      success: true,
      message: "Event diabaikan.",
    });
  } catch (error) {
    if (error.message === "DUPLICATE_PAYMENT") {
      return NextResponse.json(
        { success: false, message: "Pembayaran ganda terdeteksi." },
        { status: 409 }
      );
    }

    if (error.code === "P2002") {
      const target = error.meta?.target;
      const isEventDuplicate =
        Array.isArray(target) &&
        target.some((field) => String(field).includes("provider_event_key"));

      if (isEventDuplicate) {
        return NextResponse.json({
          success: true,
          message: "Webhook duplikat. Sudah diproses.",
        });
      }
    }

    console.error("POST /api/webhooks/xendit:", error);

    return NextResponse.json(
      { success: false, message: "Gagal memproses webhook." },
      { status: 500 }
    );
  }
}
