"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { X, Loader2, Minus, Plus, Sparkles } from "lucide-react";
import { getGifts } from "@/services/gift.service";
import {
  createGiftOrder,
  createPaymentSession,
} from "@/services/vote.service";
import { getGiftConfig } from "@/constants/gifts";

const formatRupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

function GiftThumbnail({ gift }) {
  const config = getGiftConfig(gift.name);
  const [src, setSrc] = useState(gift.imageUrl || config.imageUrl);

  return (
    <div
      className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border p-1.5"
      style={{
        backgroundColor: config.surface,
        borderColor: config.border,
      }}
    >
      <Image
        src={src}
        alt={gift.name}
        fill
        sizes="64px"
        onError={() => {
          if (src !== config.imageUrl) {
            setSrc(config.imageUrl);
          }
        }}
        className="object-contain p-1"
      />
    </div>
  );
}

export default function GiftModal({ candidate, onClose }) {
  const [gifts, setGifts] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadGifts() {
      try {
        const data = await getGifts();

        if (!ignore) {
          setGifts(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadGifts();

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    function handleEsc(event) {
      if (event.key === "Escape" && !processing) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose, processing]);

  const selectedItems = useMemo(
    () =>
      gifts
        .filter((gift) => (quantities[gift.id] || 0) > 0)
        .map((gift) => ({
          giftId: gift.id,
          quantity: quantities[gift.id],
        })),
    [gifts, quantities]
  );

  const totalAmount = gifts.reduce(
    (total, gift) => total + gift.price * (quantities[gift.id] || 0),
    0
  );

  const totalVotes = gifts.reduce(
    (total, gift) => total + gift.voteValue * (quantities[gift.id] || 0),
    0
  );

  function updateQuantity(giftId, amount) {
    setError("");
    setQuantities((previous) => ({
      ...previous,
      [giftId]: Math.max(0, Math.min(99, (previous[giftId] || 0) + amount)),
    }));
  }

  async function handleCheckout() {
    if (selectedItems.length === 0) {
      setError("Pilih minimal satu gift.");
      return;
    }

    try {
      setProcessing(true);
      setError("");

      const order = await createGiftOrder(candidate.id, selectedItems);
      const payment = await createPaymentSession(order.id);

      if (!payment.checkoutUrl) {
        throw new Error("URL pembayaran tidak tersedia.");
      }

      window.location.assign(payment.checkoutUrl);
    } catch (err) {
      setError(err.message || "Gagal memproses pembayaran.");
      setProcessing(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gift-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0D0A19]/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !processing) {
          onClose();
        }
      }}
    >
      <section className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-2xl border border-[#332A49] bg-[#19152A] text-[#F7F4FC] shadow-[0_28px_70px_-15px_rgba(0,0,0,0.9)] sm:rounded-2xl">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-[#332A49] bg-[#19152A] px-5 py-4 sm:px-6">
          <div>
            <p className="font-mono text-[10px] tracking-[0.18em] text-[#A783FF]">
              DUKUNGAN KANDIDAT
            </p>
            <h2
              id="gift-modal-title"
              className="mt-1 font-display text-xl font-bold tracking-tight"
            >
              Kirim Gift untuk {candidate.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={processing}
            className="rounded-xl border border-[#332A49] bg-[#211B38] p-2 text-[#AAA3BB] transition-colors hover:border-[#A783FF]/50 hover:text-[#F7F4FC] disabled:opacity-40"
            aria-label="Tutup modal"
          >
            <X size={18} />
          </button>
        </header>

        <div className="space-y-3 p-5 sm:p-6">
          {loading ? (
            <div className="flex items-center justify-center gap-3 py-12 text-sm text-[#AAA3BB]">
              <Loader2 className="animate-spin text-[#A783FF]" size={20} />
              <span>Memuat katalog gift...</span>
            </div>
          ) : gifts.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#AAA3BB]">
              Belum ada gift yang tersedia.
            </p>
          ) : (
            gifts.map((gift) => {
              const qty = quantities[gift.id] || 0;
              const isSelected = qty > 0;
              const config = getGiftConfig(gift.name);

              return (
                <article
                  key={gift.id}
                  className={`flex items-center gap-3.5 rounded-2xl border p-3.5 transition-all sm:gap-4 sm:p-4 ${
                    isSelected
                      ? "border-[#8052E8] bg-[#211B38] shadow-[0_0_24px_-8px_rgba(128,82,232,0.55)]"
                      : "border-[#332A49] bg-[#121020] hover:border-[#A783FF]/40"
                  }`}
                >
                  <GiftThumbnail gift={gift} />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-bold text-[#F7F4FC]">
                        {gift.name}
                      </h3>
                      <span
                        className="rounded-md px-2 py-0.5 font-mono text-[11px] font-bold"
                        style={{
                          backgroundColor: config.surface,
                          color: config.accent,
                        }}
                      >
                        +{gift.voteValue} Vote
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-xs text-[#AAA3BB]">
                      {formatRupiah(gift.price)} / gift
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateQuantity(gift.id, -1)}
                      disabled={!qty || processing}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#332A49] bg-[#19152A] text-[#F7F4FC] transition-colors hover:border-[#A783FF]/50 disabled:opacity-30"
                      aria-label={`Kurangi ${gift.name}`}
                    >
                      <Minus size={14} />
                    </button>

                    <span className="w-7 text-center font-mono text-sm font-bold text-[#F7F4FC]">
                      {qty}
                    </span>

                    <button
                      type="button"
                      onClick={() => updateQuantity(gift.id, 1)}
                      disabled={qty >= 99 || processing}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#332A49] bg-[#19152A] text-[#F7F4FC] transition-colors hover:border-[#8052E8] disabled:opacity-30"
                      aria-label={`Tambah ${gift.name}`}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>

        <footer className="sticky bottom-0 border-t border-[#332A49] bg-[#19152A] px-5 py-4 sm:px-6 sm:py-5">
          <div className="mb-4 flex items-center justify-between rounded-xl border border-[#332A49] bg-[#121020] px-4 py-3">
            <div>
              <p className="text-xs text-[#AAA3BB]">Total Vote Didapat</p>
              <p className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-lg font-bold text-[#C4A9FF]">
                <Sparkles size={15} className="text-[#A783FF]" />
                +{totalVotes.toLocaleString("id-ID")} Vote
              </p>
            </div>

            <div className="text-right">
              <p className="text-xs text-[#AAA3BB]">Total Pembayaran</p>
              <p className="mt-0.5 font-mono text-lg font-bold text-[#F7F4FC]">
                {formatRupiah(totalAmount)}
              </p>
            </div>
          </div>

          {error && (
            <p className="mb-3 rounded-xl border border-[#E66B79]/35 bg-[#E66B79]/10 p-3 text-xs text-[#E66B79] sm:text-sm">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleCheckout}
            disabled={loading || processing || selectedItems.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#8052E8] py-3.5 text-sm font-semibold text-[#F7F4FC] shadow-[0_0_24px_-4px_rgba(128,82,232,0.6)] transition-colors hover:bg-[#9368F0] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {processing ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Menyiapkan Xendit Checkout...
              </>
            ) : (
              "Lanjutkan ke Pembayaran"
            )}
          </button>
        </footer>
      </section>
    </div>
  );
}
