export const API_BASE_URL = "";

export const apiRequest = async (endpoint, options = {}) => {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    cache: options.cache || "no-store",
  });

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error("Invalid response received from the server.");
  }

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Something went wrong. Please try again."
    );
  }

  return result;
};