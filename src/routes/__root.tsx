import { QueryClientProvider } from '@tanstack/react-query';
import { createRootRoute, HeadContent, Scripts } from '@tanstack/react-router';
import { useState } from 'react';
import { ThemeProvider } from '#/components/theme-toggle';
import { TooltipProvider } from '#/components/ui/tooltip';
import { createQueryClient } from '#/lib/query-client';
import appCss from '../index.css?url';

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');var d=t!=='light';var r=document.documentElement;if(d){r.classList.add('dark')}else{r.classList.remove('dark')}r.style.colorScheme=d?'dark':'light'}catch(e){document.documentElement.classList.add('dark')}})();`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1, maximum-scale=1',
      },
      {
        title: 'Better Sketchfab - Extended 3D Model Search & Explorer',
      },
      {
        name: 'description',
        content:
          'Extended 3D model search, technical geometry inspector, polycount filters, and advanced shading explorer for downloadable Sketchfab models.',
      },
    ],
    links: [
      {
        rel: 'icon',
        type: 'image/svg+xml',
        href: '/favicon.svg',
      },
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => createQueryClient());

  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="bg-background text-foreground min-h-screen font-sans antialiased selection:bg-primary selection:text-primary-foreground">
        <QueryClientProvider client={queryClient}>
          <ThemeProvider defaultTheme="dark" storageKey="theme">
            <TooltipProvider>{children}</TooltipProvider>
          </ThemeProvider>
        </QueryClientProvider>
        <Scripts />
      </body>
    </html>
  );
}
