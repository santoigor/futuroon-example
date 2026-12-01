import type { FieldValues, Path } from "react-hook-form";
import { getSessionToken } from "@/data-access/session";
import { addSearchParams } from "./helpers/add-search-params";

const BACKEND_URL = process.env.BACKEND_URL;
const API_KEY = process.env.X_API_KEY;

export type ActionFormResult<
  TData = void,
  TFieldValues extends FieldValues = FieldValues,
> =
  | {
      success: true;
      data: TData;
      message?: string;
    }
  | {
      success: false;
      message: string;
      errors?: Partial<Record<Path<TFieldValues>, string[] | string>>;
    };

export class ApiError extends Error {
  constructor(
    public message: string,
    public errors?: Record<string, string[] | string>,
    public status?: number,
  ) {
    super(message);
  }
}

async function getForwardedUserAgent(): Promise<string | undefined> {
  if (typeof window !== "undefined") {
    return undefined;
  }

  try {
    const { headers } = await import("next/headers");
    const incomingHeaders = await headers();
    const userAgent = incomingHeaders.get("user-agent");

    return userAgent?.trim() ? userAgent : undefined;
  } catch {
    return undefined;
  }
}

async function getForwardedUserIp(): Promise<string | undefined> {
  if (typeof window !== "undefined") {
    return undefined;
  }

  try {
    const { headers } = await import("next/headers");
    const incomingHeaders = await headers();
    const forwardedFor = incomingHeaders.get("x-forwarded-for");
    const realIp = incomingHeaders.get("x-real-ip");
    const vercelForwardedFor = incomingHeaders.get("x-vercel-forwarded-for");
    const cfConnectingIp = incomingHeaders.get("cf-connecting-ip");
    const clientIp = incomingHeaders.get("x-client-ip");

    const rawIp =
      forwardedFor?.split(",")[0]?.trim() ||
      realIp?.trim() ||
      vercelForwardedFor?.split(",")[0]?.trim() ||
      cfConnectingIp?.trim() ||
      clientIp?.trim();

    return rawIp || undefined;
  } catch {
    return undefined;
  }
}

function normalizeApiErrorMessage(rawMessage: unknown): string {
  if (typeof rawMessage === "string" && rawMessage.trim()) {
    return rawMessage;
  }

  if (Array.isArray(rawMessage)) {
    const firstValidMessage = rawMessage.find(
      (item): item is string =>
        typeof item === "string" && item.trim().length > 0,
    );

    if (firstValidMessage) {
      return firstValidMessage;
    }
  }

  return "Erro na comunicação";
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) {
    return {} as T;
  }

  const contentType = response.headers.get("content-type");
  const isJson = contentType?.includes("application/json");
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(
      normalizeApiErrorMessage(data?.message),
      data?.errors,
      response.status,
    );
  }

  return data as T;
}

export const getHeaders = async (token?: string) => {
  const userAgent = await getForwardedUserAgent();
  const userIp = await getForwardedUserIp();

  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...(userAgent && { "x-user-agent": userAgent }),
    ...(userIp && { "x-user-ip": userIp }),
    ...(process.env.NODE_ENV === "production" &&
      API_KEY && { "x-api-key": API_KEY }),
  };
};

type ApiGetOptions = {
  cache?: RequestCache;
  tags?: string[];
  revalidate?: number | false;
};

export const api = {
  async get<T>(
    endpoint: string,
    params?: object,
    options?: ApiGetOptions,
  ): Promise<T> {
    const token = await getSessionToken();

    const baseUrl = BACKEND_URL + endpoint;

    const urlWithParams = params ? addSearchParams(baseUrl, params) : baseUrl;

    const requestInit: RequestInit & {
      next?: {
        tags?: string[];
        revalidate?: number;
      };
    } = {
      method: "GET",
      headers: await getHeaders(token),
      ...(options?.cache ? { cache: options.cache } : {}),
    };

    if (options?.tags?.length || options?.revalidate !== undefined) {
      requestInit.next = {
        ...(options.tags?.length ? { tags: options.tags } : {}),
        ...(typeof options.revalidate === "number"
          ? { revalidate: options.revalidate }
          : {}),
      };
    }

    const res = await fetch(urlWithParams, requestInit);

    return handleResponse<T>(res);
  },

  async post<T, B>(endpoint: string, body: B): Promise<T> {
    const token = await getSessionToken();

    const res = await fetch(BACKEND_URL + endpoint, {
      method: "POST",
      headers: await getHeaders(token),
      body: JSON.stringify(body),
    });

    return handleResponse<T>(res);
  },

  async put<T, B>(endpoint: string, body: B): Promise<T> {
    const token = await getSessionToken();

    const res = await fetch(BACKEND_URL + endpoint, {
      method: "PUT",
      headers: await getHeaders(token),
      body: JSON.stringify(body),
    });

    return handleResponse<T>(res);
  },

  async patch<T, B = void>(endpoint: string, body?: B): Promise<T> {
    const token = await getSessionToken();

    const init: RequestInit = {
      method: "PATCH",
      headers: await getHeaders(token),
    };

    if (body !== undefined) {
      // only include body when provided
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      // biome-ignore lint/suspicious/noExplicitAny: Tipagem complexa ignorada
      (init as any).body = JSON.stringify(body);
    }

    const res = await fetch(BACKEND_URL + endpoint, init);

    return handleResponse<T>(res);
  },

  async delete<T>(endpoint: string): Promise<T> {
    const token = await getSessionToken();

    const res = await fetch(BACKEND_URL + endpoint, {
      method: "DELETE",
      headers: await getHeaders(token),
    });

    return handleResponse<T>(res);
  },
};
