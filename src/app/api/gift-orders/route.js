
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function POST(request) {
  try {
    // 1. Pastikan user sudah login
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

    // 2. Baca request body
    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Format request body tidak valid.",
        },
        { status: 400 }
      );
    }

    const { candidateId, items } = body;

    // 3. Validasi input dasar
    if (
      typeof candidateId !== "string" ||
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 20
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Candidate ID dan daftar gift wajib diisi.",
        },
        { status: 400 }
      );
    }

    // 4. Validasi setiap item gift
    const giftIds = new Set();

    for (const item of items) {
      if (
        typeof item.giftId !== "string" ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 99 ||
        giftIds.has(item.giftId)
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Data gift tidak valid. Pastikan gift tidak duplikat dan kuantitas antara 1-99.",
          },
          { status: 400 }
        );
      }

      giftIds.add(item.giftId);
    }

    // 5. Proses validasi database dan pembuatan order
    const order = await prisma.$transaction(async (tx) => {
      // Pastikan kandidat tersedia dan arenanya sedang LIVE
      const candidate = await tx.candidate.findFirst({
        where: {
          id: candidateId,
          arena: {
            status: "LIVE",
          },
        },
        select: {
          id: true,
          name: true,
          arenaId: true,
        },
      });

      if (!candidate) {
        throw new Error("CANDIDATE_NOT_AVAILABLE");
      }

      // Ambil data gift langsung dari database
      const gifts = await tx.gift.findMany({
        where: {
          id: {
            in: [...giftIds],
          },
          isActive: true,
        },
      });

      if (gifts.length !== giftIds.size) {
        throw new Error("GIFT_NOT_AVAILABLE");
      }

      // 6. Hitung harga dan vote di backend
      const giftMap = new Map(
        gifts.map((gift) => [gift.id, gift])
      );

      const orderItems = items.map((item) => {
        const gift = giftMap.get(item.giftId);

        const subtotal = gift.price * item.quantity;
        const totalVotes = gift.voteValue * item.quantity;

        return {
          giftId: gift.id,
          quantity: item.quantity,
          unitPrice: gift.price,
          unitVoteValue: gift.voteValue,
          subtotal,
          totalVotes,
        };
      });

      const totalAmount = orderItems.reduce(
        (total, item) => total + item.subtotal,
        0
      );

      const totalVotes = orderItems.reduce(
        (total, item) => total + item.totalVotes,
        0
      );

      if (
        !Number.isSafeInteger(totalAmount) ||
        !Number.isSafeInteger(totalVotes)
      ) {
        throw new Error("ORDER_AMOUNT_INVALID");
      }

      // 7. Simpan order beserta item gift
      return tx.giftOrder.create({
        data: {
          userId: user.id,
          candidateId: candidate.id,
          referenceId: `AJM-${randomUUID()}`,
          totalAmount,
          totalVotes,
          status: "PENDING",
          items: {
            create: orderItems,
          },
        },
        include: {
          items: {
            include: {
              gift: {
                select: {
                  name: true,
                  imageUrl: true,
                },
              },
            },
          },
          candidate: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });
    });

    // 8. Berikan respons
    return NextResponse.json(
      {
        success: true,
        message: "Gift order berhasil dibuat.",
        data: order,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error.message === "CANDIDATE_NOT_AVAILABLE") {
      return NextResponse.json(
        {
          success: false,
          message: "Kandidat tidak ditemukan atau arenanya tidak aktif.",
        },
        { status: 404 }
      );
    }

    if (error.message === "GIFT_NOT_AVAILABLE") {
      return NextResponse.json(
        {
          success: false,
          message: "Satu atau lebih gift tidak tersedia.",
        },
        { status: 400 }
      );
    }

    if (error.message === "ORDER_AMOUNT_INVALID") {
      return NextResponse.json(
        {
          success: false,
          message: "Total transaksi tidak valid.",
        },
        { status: 400 }
      );
    }

    console.error("POST /api/gift-orders:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Terjadi kesalahan saat membuat gift order.",
      },
      { status: 500 }
    );
  }
}
