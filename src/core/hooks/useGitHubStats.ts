import { useEffect, useState } from 'react';
import { PROJECT_META } from '../config/project';

export interface GitHubStats {
  stars: number | null;
  forks: number | null;
}

const CACHE_KEY = 'lino-gh-stats-v1';
const CACHE_TTL_MS = 15 * 60 * 1000;

interface CachedEntry {
  timestamp: number;
  stars: number;
  forks: number;
}

function readCachedStats(): GitHubStats | null {
  try {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedEntry>;
    if (
      typeof parsed.timestamp === 'number' &&
      Date.now() - parsed.timestamp < CACHE_TTL_MS &&
      typeof parsed.stars === 'number' &&
      typeof parsed.forks === 'number'
    ) {
      return { stars: parsed.stars, forks: parsed.forks };
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
}

export function useGitHubStats(): GitHubStats {
  const [stats, setStats] = useState<GitHubStats>(() => {
    return readCachedStats() ?? { stars: null, forks: null };
  });

  useEffect(() => {
    const cached = readCachedStats();
    if (cached) return;

    const controller = new AbortController();

    fetch(PROJECT_META.githubApiUrl, {
      signal: controller.signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { stargazers_count?: unknown; forks_count?: unknown } | null) => {
        if (!data || typeof data.stargazers_count !== 'number') return;
        const next: GitHubStats = {
          stars: data.stargazers_count,
          forks: typeof data.forks_count === 'number' ? data.forks_count : 0,
        };
        setStats(next);
        try {
          sessionStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ timestamp: Date.now(), ...next }),
          );
        } catch {
          // Ignore storage quota errors
        }
      })
      .catch(() => {
        // Offline, private repo, or rate-limited — fall back cleanly
      });

    return () => controller.abort();
  }, []);

  return stats;
}
