type QueryParams = Record<string, string | number | boolean>;

type RequestOptions = {
  params?: QueryParams;
  signal?: AbortSignal;
};

export class HttpError<T = unknown> extends Error {
  constructor(
    readonly status: number,
    readonly data: T | null,
  ) {
    super(`Request failed with status code ${status}`);
    this.name = 'HttpError';
  }
}

export const isAbortError = (err: unknown): boolean => err instanceof DOMException && err.name === 'AbortError';

export const isHttpError = <T = unknown>(err: unknown): err is HttpError<T> => err instanceof HttpError;

const buildUrl = (url: string, params?: QueryParams): string => {
  if (!params) return url;

  const search = new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)]));

  return `${url}${url.includes('?') ? '&' : '?'}${search}`;
};

const parseBody = async (response: Response): Promise<unknown> => {
  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

const request = async <T>(url: string, init: RequestInit): Promise<T> => {
  const response = await fetch(url, init);
  const data = await parseBody(response);

  if (!response.ok) throw new HttpError(response.status, data);

  return data as T;
};

export const httpGet = <T>(url: string, { params, signal }: RequestOptions = {}): Promise<T> =>
  request<T>(buildUrl(url, params), { signal });

export const httpPost = <T>(url: string, body: unknown, { params, signal }: RequestOptions = {}): Promise<T> =>
  request<T>(buildUrl(url, params), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
