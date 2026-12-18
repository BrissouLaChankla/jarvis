import { createSign } from "crypto";

export type PageMove = {
  path: string;
  current: number;
  previous: number;
  delta: number;
};

export type SeoSnapshot = {
  gscReady: boolean;
  umamiReady: boolean;
  gscError: string | null;
  umamiError: string | null;
  gaining: PageMove[];
  losing: PageMove[];
};

function env(name: string): string {
  return (process.env[name] || "").trim();
}

export function gscConfigured(): boolean {
  return Boolean(env("GSC_SITE_URL") && env("GSC_CLIENT_EMAIL") && env("GSC_PRIVATE_KEY"));
}

export function umamiConfigured(): boolean {
  return Boolean(env("UMAMI_API_KEY") && env("UMAMI_WEBSITE_ID"));
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function daysAgo(n: number): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - n);
  return d;
}

function b64url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url");
}

async function googleAccessToken(): Promise<string> {
  const email = env("GSC_CLIENT_EMAIL");
  const key = env("GSC_PRIVATE_KEY").replace(/\\n/g, "\n");
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(
    JSON.stringify({
      iss: email,
      scope: "https://www.googleapis.com/auth/webmasters.readonly",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  );
  const unsigned = `${header}.${claim}`;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  const jwt = `${unsigned}.${signer.sign(key, "base64url")}`;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });
  if (!res.ok) {
    throw new Error(`Jeton Google ${res.status}`);
  }
  const json = (await res.json()) as { access_token?: string };
  if (!json.access_token) throw new Error("Jeton Google manquant");
  return json.access_token;
}

async function gscPages(start: string, end: string): Promise<Map<string, number>> {
  const token = await googleAccessToken();
  const site = encodeURIComponent(env("GSC_SITE_URL"));
  const res = await fetch(
    `https://www.googleapis.com/webmasters/v3/sites/${site}/searchAnalytics/query`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        startDate: start,
        endDate: end,
        dimensions: ["page"],
        rowLimit: 250,
      }),
    },
  );
  if (!res.ok) {
    throw new Error(`Search Console ${res.status}`);
  }
  const json = (await res.json()) as {
    rows?: { keys?: string[]; clicks?: number }[];
  };
  const map = new Map<string, number>();
  for (const row of json.rows || []) {
    const page = row.keys?.[0];
    if (!page) continue;
    map.set(page, row.clicks || 0);
  }
  return map;
}

type UmamiMetric = { x?: string; y?: number };

async function umamiPages(startAt: number, endAt: number): Promise<Map<string, number>> {
  const base = env("UMAMI_API_URL") || "https://api.umami.is/v1";
  const id = env("UMAMI_WEBSITE_ID");
  const url = new URL(`${base.replace(/\/$/, "")}/websites/${id}/metrics`);
  url.searchParams.set("type", "path");
  url.searchParams.set("startAt", String(startAt));
  url.searchParams.set("endAt", String(endAt));
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${env("UMAMI_API_KEY")}`,
      Accept: "application/json",
    },
  });
  if (!res.ok) {
    throw new Error(`Umami ${res.status}`);
  }
  const json = (await res.json()) as UmamiMetric[] | { data?: UmamiMetric[] };
  const rows = Array.isArray(json) ? json : json.data || [];
  const map = new Map<string, number>();
  for (const row of rows) {
    if (!row.x) continue;
    map.set(row.x, row.y || 0);
  }
  return map;
}

function diffMaps(current: Map<string, number>, previous: Map<string, number>): PageMove[] {
  const keys = new Set([...current.keys(), ...previous.keys()]);
  const moves: PageMove[] = [];
  for (const path of keys) {
    const cur = current.get(path) || 0;
    const prev = previous.get(path) || 0;
    const delta = cur - prev;
    if (delta === 0) continue;
    moves.push({ path, current: cur, previous: prev, delta });
  }
  return moves;
}

function topMoves(moves: PageMove[]): { gaining: PageMove[]; losing: PageMove[] } {
  const gaining = moves
    .filter((m) => m.delta > 0)
    .sort((a, b) => b.delta - a.delta)
    .slice(0, 8);
  const losing = moves
    .filter((m) => m.delta < 0)
    .sort((a, b) => a.delta - b.delta)
    .slice(0, 8);
  return { gaining, losing };
}

export async function loadSeo(): Promise<SeoSnapshot> {
  const gscReady = gscConfigured();
  const umamiReady = umamiConfigured();
  const snapshot: SeoSnapshot = {
    gscReady,
    umamiReady,
    gscError: null,
    umamiError: null,
    gaining: [],
    losing: [],
  };

  const maps: { current: Map<string, number>; previous: Map<string, number> }[] = [];

  if (gscReady) {
    try {
      const currentEnd = daysAgo(3);
      const currentStart = daysAgo(9);
      const previousEnd = daysAgo(10);
      const previousStart = daysAgo(16);
      const [current, previous] = await Promise.all([
        gscPages(isoDate(currentStart), isoDate(currentEnd)),
        gscPages(isoDate(previousStart), isoDate(previousEnd)),
      ]);
      maps.push({ current, previous });
    } catch (error) {
      snapshot.gscError = error instanceof Error ? error.message : "Search Console indisponible";
    }
  }

  if (umamiReady) {
    try {
      const now = Date.now();
      const week = 7 * 24 * 60 * 60 * 1000;
      const [current, previous] = await Promise.all([
        umamiPages(now - week, now),
        umamiPages(now - 2 * week, now - week),
      ]);
      maps.push({ current, previous });
    } catch (error) {
      snapshot.umamiError = error instanceof Error ? error.message : "Umami indisponible";
    }
  }

  if (maps.length === 0) return snapshot;

  const mergedCurrent = new Map<string, number>();
  const mergedPrevious = new Map<string, number>();
  for (const { current, previous } of maps) {
    for (const [path, value] of current) {
      mergedCurrent.set(path, (mergedCurrent.get(path) || 0) + value);
    }
    for (const [path, value] of previous) {
      mergedPrevious.set(path, (mergedPrevious.get(path) || 0) + value);
    }
  }

  const { gaining, losing } = topMoves(diffMaps(mergedCurrent, mergedPrevious));
  snapshot.gaining = gaining;
  snapshot.losing = losing;
  return snapshot;
}
