// src/spotify/auth.ts
import { getEnv } from '../util/env.js';

type SpotifyTokenResponse = {
  access_token: string;
  token_type: 'Bearer';
  expires_in: number; // seconds
};

export type SpotifyToken = {
  token: string;
  expiresIn: number; // seconds
};

const TOKEN_URL = 'https://accounts.spotify.com/api/token';

// prepare constant headers & body builder
const headers = new Headers({
  'Content-Type': 'application/x-www-form-urlencoded',
});

export async function getSpotifyAccessToken(): Promise<SpotifyToken> {
  const CLIENT_ID = getEnv('CLIENT_ID');
  const CLIENT_SECRET = getEnv('CLIENT_SECRET');

  const formBody = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
  });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const res = await fetch(TOKEN_URL, {
      method: 'POST',
      headers,
      body: formBody,
      signal: controller.signal,
    });

    if (!res.ok) {
      let details: unknown;
      try { details = await res.json(); } catch {}
      throw new Error(
        `Spotify token request failed: ${res.status} ${res.statusText}` +
        (details ? ` — ${JSON.stringify(details)}` : '')
      );
    }

    const data = (await res.json()) as SpotifyTokenResponse;
    return { token: data.access_token, expiresIn: data.expires_in };
  } finally {
    clearTimeout(timeout);
  }
}
