async function postData(url, body) {
  const response = await fetch(url, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Permintaan gagal.");
  }

  return result.data;
}

export function createGiftOrder(candidateId, items) {
  return postData("/api/gift-orders", {
    candidateId,
    items,
  });
}

export function createPaymentSession(orderId) {
  return postData(`/api/gift-orders/${orderId}/payment`, {});
}

export async function getGiftOrderById(orderId) {
  const response = await fetch(`/api/gift-orders/${orderId}`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Gagal mengambil status order.");
  }

  return result.data;
}
