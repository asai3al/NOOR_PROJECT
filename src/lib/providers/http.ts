export class DataSourceError extends Error {
  readonly source: string;
  readonly detail: string;

  constructor(source: string, detail: string) {
    super(`${source}: ${detail}`);
    this.name = "DataSourceError";
    this.source = source;
    this.detail = detail;
  }
}

interface FetchOptions {
  source: string;
  revalidate?: number;
  timeoutMs?: number;
  accept?: string;
}

export async function fetchJson<T>(url: string, options: FetchOptions): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 9000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { accept: options.accept ?? "application/json" },
      next: { revalidate: options.revalidate ?? 3600 },
    });

    if (!response.ok) {
      throw new DataSourceError(options.source, `HTTP ${response.status}`);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof DataSourceError) throw error;
    const message = error instanceof Error ? error.message : "تعذّر الوصول إلى المصدر";
    throw new DataSourceError(options.source, message);
  } finally {
    clearTimeout(timer);
  }
}

export function isDataSourceError(error: unknown): error is DataSourceError {
  return error instanceof DataSourceError;
}
