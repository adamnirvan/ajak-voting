async function request(url, options = {}) {
  const response = await fetch(url, {
    credentials: "include",
    ...options,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Terjadi kesalahan.");
  }

  return result.data;
}

export function getGifts() {
  return request("/api/gifts", {
    method: "GET",
    cache: "no-store",
  });
}
