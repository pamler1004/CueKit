import * as React from "react";
import type { ComponentCodePayload } from "@/generated/registry";

export type { ComponentCodePayload };

const codeCache = new Map<string, ComponentCodePayload>();
const pendingCache = new Map<string, Promise<ComponentCodePayload>>();

export async function fetchComponentCode(slug: string): Promise<ComponentCodePayload> {
  const cached = codeCache.get(slug);
  if (cached) return cached;

  const inflight = pendingCache.get(slug);
  if (inflight) return inflight;

  const req = fetch(`/ai/code/${encodeURIComponent(slug)}.json`)
    .then(async (res) => {
      if (!res.ok) throw new Error(`Failed to load code for ${slug} (${res.status})`);
      const data = (await res.json()) as ComponentCodePayload;
      codeCache.set(slug, data);
      pendingCache.delete(slug);
      return data;
    })
    .catch((err) => {
      pendingCache.delete(slug);
      throw err;
    });

  pendingCache.set(slug, req);
  return req;
}

export function useComponentCode(slug: string) {
  const [data, setData] = React.useState<ComponentCodePayload | null>(
    () => codeCache.get(slug) ?? null,
  );
  const [error, setError] = React.useState<string | null>(null);
  const [attempt, setAttempt] = React.useState(0);
  const retry = () => {
    setError(null);
    setAttempt((value) => value + 1);
  };

  React.useEffect(() => {
    let active = true;
    const cached = codeCache.get(slug);
    if (cached) {
      setData(cached);
      setError(null);
      return;
    }

    setData(null);
    setError(null);

    fetchComponentCode(slug)
      .then((payload) => {
        if (active) setData(payload);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load source");
        }
      });

    return () => {
      active = false;
    };
  }, [slug, attempt]);

  return { data, loading: !data && !error, error, retry };
}
