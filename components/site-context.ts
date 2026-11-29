'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { BranchId, Gym, Lang, Localized, Resource, ResourceMap } from '@/lib/model';

type SiteContextValue = {
  lang: Lang;
  gym: Gym;
  branch: BranchId;
  setBranch: (id: BranchId) => void;
  href: (page: string) => string;
  t: (key: string) => string;
  pick: (value: Localized) => string;
};

export const SiteContext = createContext<SiteContextValue | null>(null);

export function useSite() {
  const context = useContext(SiteContext);
  if (!context) throw new Error('SiteContext is required');
  return context;
}

const pendingResources = new Map<Resource, Promise<unknown>>();

function loadResource<K extends Resource>(key: K): Promise<ResourceMap[K]> {
  const pending = pendingResources.get(key);
  if (pending) return pending as Promise<ResourceMap[K]>;

  const request = fetch(`/api/${key}`, { cache: 'no-store' })
    .then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json() as Promise<ResourceMap[K]>;
    })
    .finally(() => pendingResources.delete(key));
  pendingResources.set(key, request);
  return request;
}

export function useResource<K extends Resource>(key: K) {
  const [data, setData] = useState<ResourceMap[K]>();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => {
    setError(false);
    setAttempt(current => current + 1);
  }, []);

  useEffect(() => {
    let active = true;
    loadResource(key)
      .then(value => {
        if (!active) return;
        setError(false);
        setData(value);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => { active = false; };
  }, [key, attempt]);

  return { data, error, retry };
}
