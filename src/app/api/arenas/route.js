import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET() {
  try {
    // 1. Validasi pengguna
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

    // 2. Ambil daftar arena dari database
    const arenas = await prisma.arena.findMany({
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        name: true,
        description: true,
        bannerUrl: true,
        status: true,
        startAt: true,
        endAt: true,
        createdAt: true,
        _count: {
          select: {
            candidates: true,
          },
        },
      },
    });

    // 3. Kirim response
    return NextResponse.json({
      success: true,
      message: "Daftar arena berhasil diambil.",
      data: arenas,
    });
  } catch (error) {
    console.error("GET /api/arenas:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Terjadi kesalahan saat mengambil daftar arena.",
      },
      { status: 500 }
    );
  }
}
