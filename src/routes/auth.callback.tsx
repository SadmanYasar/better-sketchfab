import { createFileRoute } from '@tanstack/react-router';
import { escapeHtml, jsonForScript } from '#/lib/html';

function htmlResponse(body: string, status = 200, extraHeaders?: Record<string, string>) {
  return new Response(body, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', ...extraHeaders },
  });
}

export const Route = createFileRoute('/auth/callback')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const code = url.searchParams.get('code');
        const error = url.searchParams.get('error');
        const errorDescription = url.searchParams.get('error_description');
        const targetOrigin = url.origin;

        if (error) {
          return htmlResponse(`<!DOCTYPE html>
<html>
  <head><title>Sketchfab Auth Error</title></head>
  <body style="background:#0A0A0B;color:#fff;font-family:sans-serif;padding:2rem;text-align:center;">
    <h3 style="color:#f87171;">Authorization Refused or Failed</h3>
    <p style="color:#a1a1aa;font-size:14px;">${escapeHtml(errorDescription || error)}</p>
    <script>setTimeout(() => window.close(), 3000);</script>
  </body>
</html>`);
        }

        if (!code) {
          return new Response('Missing authorization code', { status: 400 });
        }

        const redirectUri = `${url.origin}/auth/callback`;
        const clientId = process.env.SKETCHFAB_CLIENT_ID;
        const clientSecret = process.env.SKETCHFAB_CLIENT_SECRET;

        if (!clientId || !clientSecret) {
          return htmlResponse(`<!DOCTYPE html>
<html>
  <head><title>Sketchfab Auth</title></head>
  <body style="background:#0A0A0B;color:#fff;font-family:sans-serif;padding:2rem;text-align:center;">
    <h3 style="color:#818cf8;">Sketchfab Authorization Received</h3>
    <p style="color:#a1a1aa;font-size:14px;">Finishing authorization sequence...</p>
    <script>
      if (window.opener) {
        window.opener.postMessage({
          type: 'OAUTH_CODE_RECEIVED',
          code: ${jsonForScript(code)},
          redirectUri: ${jsonForScript(redirectUri)}
        }, ${jsonForScript(targetOrigin)});
      }
    </script>
  </body>
</html>`);
        }

        try {
          const tokenRes = await fetch('https://sketchfab.com/oauth2/token/', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({
              grant_type: 'authorization_code',
              code,
              client_id: clientId,
              client_secret: clientSecret,
              redirect_uri: redirectUri,
            }).toString(),
          });

          if (!tokenRes.ok) {
            const errText = await tokenRes.text();
            return htmlResponse(`<!DOCTYPE html>
<html>
  <head><title>Token Exchange Failed</title></head>
  <body style="background:#0A0A0B;color:#fff;font-family:sans-serif;padding:2rem;text-align:center;">
    <h3 style="color:#f87171;">Token Exchange Failed</h3>
    <p style="color:#a1a1aa;font-size:13px;font-family:monospace;">${escapeHtml(errText)}</p>
    <script>setTimeout(() => window.close(), 4000);</script>
  </body>
</html>`);
          }

          const tokenData = await tokenRes.json();
          const accessToken = tokenData.access_token;

          let user = null;
          if (accessToken) {
            const userRes = await fetch('https://api.sketchfab.com/v3/me', {
              headers: { Authorization: `Bearer ${accessToken}` },
            });
            if (userRes.ok) {
              user = await userRes.json();
            }
          }

          return htmlResponse(
            `<!DOCTYPE html>
<html>
  <head><title>Authentication Successful</title></head>
  <body style="background:#0A0A0B;color:#fff;font-family:sans-serif;padding:2rem;text-align:center;">
    <h3 style="color:#34d399;">Connected to Sketchfab!</h3>
    <p style="color:#a1a1aa;font-size:14px;">Closing window...</p>
    <script>
      if (window.opener) {
        window.opener.postMessage({
          type: 'OAUTH_AUTH_SUCCESS',
          token: ${jsonForScript(accessToken)},
          user: ${jsonForScript(user || {})},
          authType: 'Bearer'
        }, ${jsonForScript(targetOrigin)});
        window.close();
      } else {
        window.location.href = '/';
      }
    </script>
  </body>
</html>`,
            200,
            {
              'Set-Cookie': `sketchfab_token=${accessToken}; Path=/; HttpOnly; Secure; SameSite=None; Max-Age=${30 * 24 * 60 * 60}`,
            },
          );
        } catch (err: any) {
          return htmlResponse(`<!DOCTYPE html>
<html>
  <head><title>Auth Exception</title></head>
  <body style="background:#0A0A0B;color:#fff;font-family:sans-serif;padding:2rem;text-align:center;">
    <h3 style="color:#f87171;">Authentication Exception</h3>
    <p style="color:#a1a1aa;font-size:14px;">${escapeHtml(err.message || 'Unknown error')}</p>
    <script>setTimeout(() => window.close(), 4000);</script>
  </body>
</html>`);
        }
      },
    },
  },
});
