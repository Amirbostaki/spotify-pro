
import { getSpotifyAccessToken } from './spotify/auth.js';

getSpotifyAccessToken()
  .then(({ token, expiresIn }) => {
    console.log('Spotify access token:', token);
    console.log('Expires in (seconds):', expiresIn);
  })
  .catch((err) => {
    if (err instanceof Error && err.name === 'AbortError') {
      console.error('Token request timed out.');
    } else {
      console.error('Failed to get token:', err);
    }
    process.exit(1);
  });
