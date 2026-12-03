"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, Loader2 } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import LoadingState from "@/components/shared/Loading";
import { getGiftOrderById } from "@/services/vote.service";

function FailedContent() {
  const params = useSearchParams();
  const router = useRouter();
  const orderId = params.get("order_id");
  const [backHref, setBackHref] = useState("/arena");
  const [resolving, setResolving] = useState(Boolean(orderId));

  useEffect(() => {
    if (!orderId) return;

    let ignore = false;

    async function resolveArena() {
      try {
        const order = await getGiftOrderById(orderId);
        const arenaId = order?.candidate?.arenaId;
        if (!ignore && arenaId) {
          const targetUrl = `/arena/${arenaId}?payment=cancelled&order_id=${encodeURIComponent(orderId)}`;
          setBackHref(targetUrl);
          router.replace(targetUrl);
          return;
        }
      } catch {
        // Fallback to /arena
      }

      if (!ignore) {
        setResolving(false);
      }
    }

    resolveArena();
    return () => {
      ignore = true;
    };
  }, [orderId, router]);

  return (
    <AppShell>
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-6 py-12">
        <div className="w-full max-w-md rounded-2xl border border-[#E66B79]/35 bg-[#19152A] p-8 text-center shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E66B79]/35 bg-[#E66B79]/15 text-[#E66B79]">
            <AlertTriangle size={32} />
          </div>

          <h1 className="mt-6 font-display text-2xl font-bold tracking-tight text-[#F7F4FC]">
            Pembayaran Dibatalkan
          </h1>

          <p className="mt-3 font-sans text-sm leading-6 text-[#AAA3BB]">
            {resolving
              ? "Mengalihkan kamu kembali ke arena..."
              : "Transaksi tidak diselesaikan sehingga tidak ada vote yang ditambahkan. Kamu dapat mencoba kembali kapan saja."}
          </p>

          <Link
            href={backHref}
            className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#8052E8] py-3.5 text-sm font-semibold text-[#F7F4FC] transition-colors hover:bg-[#9368F0]"
          >
            {resolving && <Loader2 size={16} className="animate-spin" />}
            Kembali ke Arena
          </Link>
        </div>
      </main>
    </AppShell>
  );
}

export default function PaymentFailedPage() {
  return (
    <Suspense fallback={<LoadingState fullScreen label="MEMUAT..." />}>
      <FailedContent />
    </Suspense>
  );
}
