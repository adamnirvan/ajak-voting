async function fetchApi(url) {
  const response = await fetch(url, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Gagal mengambil data.");
  }

  return result.data;
}

export function getArenas() {
  return fetchApi("/api/arenas");
}

export function getArenaById(id) {
  return fetchApi(`/api/arenas/${id}`);
}

export function getArenaResults(id) {
  return fetchApi(`/api/arenas/${id}/results`);
}
