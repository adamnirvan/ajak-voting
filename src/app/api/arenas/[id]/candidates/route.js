
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET(request, { params }) {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized.",
        },
        { status: 401 }
      );
    }

    const { id } = await params;

    const candidates = await prisma.candidate.findMany({
      where: {
        arenaId: id,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    return NextResponse.json({
      success: true,
      data: candidates,
    });
  } catch (error) {
    console.error("GET /api/arenas/[id]/candidates:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil kandidat.",
      },
      { status: 500 }
    );
  }
}
