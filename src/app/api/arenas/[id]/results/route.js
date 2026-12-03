import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET(request, { params }) {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id: arenaId } = await params;

    const candidates = await prisma.candidate.findMany({
      where: { arenaId },
      select: {
        id: true,
        name: true,
        description: true,
        photoUrl: true,
      },
    });

    if (candidates.length === 0) {
      return NextResponse.json({
        success: true,
        data: [],
      });
    }

    const votes = await prisma.giftOrder.groupBy({
      by: ["candidateId"],
      where: {
        status: "PAID",
        candidateId: {
          in: candidates.map((candidate) => candidate.id),
        },
      },
      _sum: {
        totalVotes: true,
      },
    });

    const voteMap = new Map(
      votes.map((item) => [
        item.candidateId,
        item._sum.totalVotes ?? 0,
      ])
    );

    const results = candidates
      .map((candidate) => ({
        ...candidate,
        totalVotes: voteMap.get(candidate.id) ?? 0,
      }))
      .sort((a, b) => b.totalVotes - a.totalVotes);

    return NextResponse.json({
      success: true,
      data: results,
    });
  } catch (error) {
    console.error("GET ARENA RESULTS ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
