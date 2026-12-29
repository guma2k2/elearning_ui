import axios from "axios";

declare module "axios" {
  interface AxiosRequestConfig {
    isRetry?: boolean;
  }
}

let unauthorizedHandler: (() => void) | null = null;
let tokenChange: Promise<unknown> = Promise.resolve();

export function registerUnauthorizedHandler(handler: () => void): () => void {
  unauthorizedHandler = handler;
  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null;
    }
  };
}

export const axiosClient = axios.create({
  baseURL: "/api/proxy",
  headers: {
    "Content-Type": "application/json",
  },
});

export const authBffClient = axios.create({
  baseURL: "/api/auth",
  headers: {
    "Content-Type": "application/json",
  },
});

/** For the other routes of this website's own server. A 401 does not end the session. */
export const bffClient = axios.create({ baseURL: "/api" });

function isUnauthorized(error: unknown) {
  return axios.isAxiosError(error) && error.response?.status === 401;
}

/** Wraps a request that replaces the token, so other requests can wait for the new one. */
export async function trackTokenChange<T>(request: Promise<T>): Promise<T> {
  tokenChange = Promise.allSettled([request]);
  try {
    return await request;
  } catch (error) {
    if (isUnauthorized(error)) {
      unauthorizedHandler?.();
    }
    throw error;
  }
}

axiosClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || !isUnauthorized(error)) {
      throw error;
    }
    // The request may have used a token that was replaced while it was running.
    // The API refused it before doing anything, so it is safe to send it again.
    if (error.config && !error.config.isRetry) {
      await tokenChange;
      return axiosClient.request({ ...error.config, isRetry: true });
    }
    unauthorizedHandler?.();
    throw error;
  }
);
