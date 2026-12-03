"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import LoadingState from "@/components/shared/Loading";
import { getGiftOrderById } from "@/services/vote.service";

function SuccessContent() {
  const params = useSearchParams();
  const router = useRouter();
  const orderId = params.get("order_id");
  const [fallbackHref, setFallbackHref] = useState("/arena");
  const [redirecting, setRedirecting] = useState(Boolean(orderId));

  useEffect(() => {
    if (!orderId) return;

    let ignore = false;

    async function redirectToArena() {
      try {
        const order = await getGiftOrderById(orderId);
        const arenaId = order?.candidate?.arenaId;

        if (!ignore && arenaId) {
          const targetUrl = `/arena/${arenaId}?order_id=${encodeURIComponent(orderId)}`;
          setFallbackHref(targetUrl);
          router.replace(targetUrl);
          return;
        }
      } catch {
        // Fallback to arena listing if order cannot be fetched
      }

      if (!ignore) {
        setRedirecting(false);
      }
    }

    redirectToArena();

    return () => {
      ignore = true;
    };
  }, [orderId, router]);

  return (
    <AppShell>
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-6 py-12">
        <div className="w-full max-w-md rounded-2xl border border-[#32C98B]/35 bg-[#19152A] p-8 text-center shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#32C98B]/35 bg-[#32C98B]/15 text-[#32C98B]">
            <CheckCircle2 size={36} />
          </div>

          <h1 className="mt-6 font-display text-2xl font-bold tracking-tight text-[#F7F4FC] sm:text-3xl">
            Pembayaran Diproses
          </h1>

          <p className="mt-3 font-sans text-sm leading-6 text-[#AAA3BB]">
            {redirecting
              ? "Mengalihkan kamu kembali ke arena untuk memverifikasi status pembayaran..."
              : "Terima kasih telah mendukung kandidat favoritmu. Kamu dapat kembali ke arena untuk melihat hasil terbaru."}
          </p>

          <Link
            href={fallbackHref}
            className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#8052E8] py-3.5 text-sm font-semibold text-[#F7F4FC] shadow-[0_0_24px_-4px_rgba(128,82,232,0.55)] transition-colors hover:bg-[#9368F0]"
          >
            {redirecting && <Loader2 size={16} className="animate-spin" />}
            Kembali ke Arena
          </Link>
        </div>
      </main>
    </AppShell>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<LoadingState fullScreen label="MEMPROSES..." />}>
      <SuccessContent />
    </Suspense>
  );
}
