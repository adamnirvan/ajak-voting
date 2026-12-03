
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

    const { id } = await params;

    const order = await prisma.giftOrder.findFirst({
      where: {
        id,
        userId: user.id,
      },
      select: {
        id: true,
        referenceId: true,
        totalAmount: true,
        totalVotes: true,
        status: true,
        checkoutUrl: true,
        paidAt: true,
        createdAt: true,
        user: {
          select: {
            fullName: true,
          },
        },
        candidate: {
          select: {
            id: true,
            name: true,
            arenaId: true,
          },
        },
        items: {
          select: {
            quantity: true,
            unitPrice: true,
            unitVoteValue: true,
            subtotal: true,
            totalVotes: true,
            gift: {
              select: {
                name: true,
                imageUrl: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order tidak ditemukan." },
        { status: 404 }
      );
    }

    const supporterName =
      order.user?.fullName ||
      user.user_metadata?.full_name ||
      "Supporter";

    const safeOrder = {
      id: order.id,
      referenceId: order.referenceId,
      totalAmount: order.totalAmount,
      totalVotes: order.totalVotes,
      status: order.status,
      checkoutUrl: order.checkoutUrl,
      paidAt: order.paidAt,
      createdAt: order.createdAt,
      candidate: order.candidate,
      items: order.items,
      supporterName,
    };

    return NextResponse.json({
      success: true,
      data: safeOrder,
    });
  } catch (error) {
    console.error("GET /api/gift-orders/[id]:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}
