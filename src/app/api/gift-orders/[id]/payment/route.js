
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function POST(request, { params }) {
    try {
        // 1. Verifikasi autentikasi
        const user = await getAuthenticatedUser();

        if (!user) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Unauthorized. Silakan login terlebih dahulu.",
                },
                { status: 401 }
            );
        }

        // 2. Ambil ID order dari URL
        const { id } = await params;

        // 3. Pastikan order milik user yang sedang login
        const order = await prisma.giftOrder.findFirst({
            where: {
                id,
                userId: user.id,
            },
            include: {
                candidate: {
                    select: {
                        name: true,
                        arenaId: true,
                    },
                },
                items: {
                    include: {
                        gift: {
                            select: {
                                name: true,
                            },
                        },
                    },
                },
            },
        });

        if (!order) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Gift order tidak ditemukan.",
                },
                { status: 404 }
            );
        }

        // 4. Pastikan order masih menunggu pembayaran
        if (order.status !== "PENDING") {
            return NextResponse.json(
                {
                    success: false,
                    message: "Order ini tidak dapat dibayar.",
                },
                { status: 400 }
            );
        }

        // 5. Cegah pembuatan session berulang
        if (order.xenditPaymentSessionId && order.checkoutUrl) {
            return NextResponse.json({
                success: true,
                message: "Payment session sudah tersedia.",
                data: {
                    orderId: order.id,
                    referenceId: order.referenceId,
                    paymentSessionId: order.xenditPaymentSessionId,
                    checkoutUrl: order.checkoutUrl,
                    totalAmount: order.totalAmount,
                    status: order.status,
                },
            });
        }

        // 6. Pastikan API Key tersedia
        const secretKey = process.env.XENDIT_SECRET_KEY;

        if (!secretKey) {
            console.error("XENDIT_SECRET_KEY belum dikonfigurasi.");

            return NextResponse.json(
                {
                    success: false,
                    message: "Konfigurasi payment gateway belum tersedia.",
                },
                { status: 500 }
            );
        }

        // 7. Buat autentikasi Basic Xendit
        const encodedKey = Buffer.from(`${secretKey}:`).toString("base64");

        // 8. Buat Payment Session di Xendit
        const xenditResponse = await fetch(
            "https://api.xendit.co/sessions",
            {
                method: "POST",
                headers: {
                    Authorization: `Basic ${encodedKey}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    reference_id: order.referenceId,
                    session_type: "PAY",
                    mode: "PAYMENT_LINK",
                    amount: order.totalAmount,
                    currency: "IDR",
                    country: "ID",
                    capture_method: "AUTOMATIC",
                    locale: "id",
                    description: `Gift voting untuk ${order.candidate.name}`,

                    success_return_url: `${process.env.NEXT_PUBLIC_APP_URL}/arena/${order.candidate.arenaId}?order_id=${order.id}`,
                    cancel_return_url: `${process.env.NEXT_PUBLIC_APP_URL}/arena/${order.candidate.arenaId}?payment=cancelled&order_id=${order.id}`,
                }),
            }
        );

        const xenditResult = await xenditResponse.json();

        // 9. Tangani kegagalan dari Xendit
        if (!xenditResponse.ok) {
            console.error("Xendit API error:", xenditResult);

            return NextResponse.json(
                {
                    success: false,
                    message: "Gagal membuat payment session di Xendit.",
                },
                { status: 502 }
            );
        }

        if (
            !xenditResult.payment_session_id ||
            !xenditResult.payment_link_url
        ) {
            console.error("Respons Xendit tidak lengkap:", xenditResult);

            return NextResponse.json(
                {
                    success: false,
                    message: "Respons Payment Session dari Xendit tidak lengkap.",
                },
                { status: 502 }
            );
        }

        // 10. Simpan informasi Payment Session ke database
        const updatedOrder = await prisma.giftOrder.update({
            where: {
                id: order.id,
            },
            data: {
                xenditPaymentSessionId:
                    xenditResult.payment_session_id,
                checkoutUrl: xenditResult.payment_link_url,
            },
        });

        // 11. Kembalikan URL checkout ke frontend
        return NextResponse.json(
            {
                success: true,
                message: "Payment session berhasil dibuat.",
                data: {
                    orderId: updatedOrder.id,
                    referenceId: updatedOrder.referenceId,
                    paymentSessionId:
                        updatedOrder.xenditPaymentSessionId,
                    checkoutUrl: updatedOrder.checkoutUrl,
                    totalAmount: updatedOrder.totalAmount,
                    status: updatedOrder.status,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("POST /api/gift-orders/[id]/payment:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Terjadi kesalahan saat membuat pembayaran.",
            },
            { status: 500 }
        );
    }
}
