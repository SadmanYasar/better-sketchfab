import { createFileRoute } from '@tanstack/react-router';
import { fetchModelMetadata } from '#/lib/sketchfabServerFns';

export const Route = createFileRoute('/api/sketchfab/metadata/$uid')({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const { uid } = params;
        const url = new URL(request.url);
        const authHeader = request.headers.get('authorization') || '';
        const tokenQuery = url.searchParams.get('sketchfab_token') || '';
        const token =
          (authHeader ? authHeader.replace(/^(Bearer|Token)\s+/i, '') : '') || tokenQuery;

        const res = await fetchModelMetadata({ data: { uid, sketchfabToken: token } });
        const status =
          res && typeof res === 'object' && 'status' in res && typeof res.status === 'number'
            ? res.status
            : 200;
        return new Response(JSON.stringify(res), {
          status,
          headers: { 'Content-Type': 'application/json' },
        });
      },
    },
  },
});
