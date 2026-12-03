import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET(request, { params }) {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id } = await params;

    const arena = await prisma.arena.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        description: true,
        bannerUrl: true,
        status: true,
        startAt: true,
        endAt: true,
      },
    });

    if (!arena) {
      return NextResponse.json(
        { success: false, message: "Arena tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: arena,
    });
  } catch (error) {
    console.error("GET /api/arenas/[id]:", error);

    return NextResponse.json(
      { success: false, message: "Gagal mengambil detail arena." },
      { status: 500 }
    );
  }
}
