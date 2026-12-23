export const BFF_BASE_URL: string =
  import.meta.env.VITE_BFF_BASE_URL ?? 'http://localhost:8080/api';

const GRAPHQL_URL = `${BFF_BASE_URL}/graphql`;

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// GraphQL responds 200 even on failure; `code` comes from errors[0].extensions.code.
export class GraphQLError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'GraphQLError';
    this.code = code;
  }
}

interface GraphQLResponse<T> {
  data?: T | null;
  errors?: { message: string; extensions?: { code?: string } }[];
}

function unwrap<T>(body: GraphQLResponse<T>): T {
  if (body.errors?.length) {
    const [first] = body.errors;
    throw new GraphQLError(first.extensions?.code ?? 'INTERNAL', first.message);
  }
  if (body.data == null) {
    throw new GraphQLError('INTERNAL', 'Empty GraphQL response');
  }
  return body.data;
}

export async function graphql<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const response = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  if (!response.ok) {
    throw new ApiError(response.status, `GraphQL request failed (${response.status})`);
  }
  return unwrap((await response.json()) as GraphQLResponse<T>);
}

// GraphQL subscription over Server-Sent Events (POST with Accept: text/event-stream).
// Returns a function that closes the stream.
export function subscribe<T>(
  query: string,
  handlers: { onData: (data: T) => void; onError?: (error: Error) => void },
  variables?: Record<string, unknown>,
): () => void {
  const controller = new AbortController();

  (async () => {
    const response = await fetch(GRAPHQL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      body: JSON.stringify({ query, variables }),
      signal: controller.signal,
    });
    if (!response.ok || !response.body) {
      throw new ApiError(response.status, `GraphQL subscription failed (${response.status})`);
    }

    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = '';
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += value;
      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() ?? '';
      for (const event of events) {
        const payload = event
          .split(/\r?\n/)
          .filter((line) => line.startsWith('data:'))
          .map((line) => line.slice(5).trim())
          .join('');
        if (!payload) continue;
        handlers.onData(unwrap(JSON.parse(payload) as GraphQLResponse<T>));
      }
    }
  })().catch((err: unknown) => {
    if (controller.signal.aborted) return;
    handlers.onError?.(err instanceof Error ? err : new Error(String(err)));
  });

  return () => controller.abort();
}
