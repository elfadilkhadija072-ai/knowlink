export class ApiError extends Error {
  constructor(message, status, type = "KnowlinkError") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.type = type;
  }
}

export async function apiFetch(path, options = {}) {
  const { body, headers, ...rest } = options;
  const response = await fetch(path, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    ...rest,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      data.erreur || `Erreur HTTP ${response.status}`,
      response.status,
      data.type || "HttpError"
    );
  }
  return data;
}

export const api = {
  get: (path) => apiFetch(path, { method: "GET" }),
  post: (path, body) => apiFetch(path, { method: "POST", body }),
};
