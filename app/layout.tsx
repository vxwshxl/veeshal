import type { Metadata, Viewport } from 'next';
import '@/styles/css/react-bits.css';
import { GlobalSparks } from './components/react-bits/global-sparks';

export const metadata: Metadata = {
  metadataBase: new URL('https://veeshal.me'),
  title: 'Veeshal D. Bodosa - Crafting Code & Cinematics',
  description:
    'Portfolio of Veeshal D. Bodosa - A creative developer and video editor blending code and cinematics to craft immersive digital experiences.',
  keywords:
    'Veeshal D. Bodosa, Web Developer, Video Editor, Portfolio, React Native, Flutter, Cinematics, Creative Developer, India',
  authors: [{ name: 'Veeshal D. Bodosa' }],
  robots: 'index, follow',
  manifest: '/site.webmanifest',
  icons: {
    icon: [
      { url: '/favicon-96x96.png', type: 'image/png', sizes: '96x96' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.ico',
    apple: { url: '/apple-touch-icon.png', sizes: '180x180' },
  },
};

export const viewport: Viewport = {
  themeColor: '#111110',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* Clash Display, served from here rather than Fontshare's stylesheet, which blocked
            the first paint on a second origin. Only these three weights ever loaded from
            there (its combined URL drops General Sans), so the page looks exactly as before. */}
        <style
          dangerouslySetInnerHTML={{
            __html: [500, 600, 700]
              .map(
                (w) =>
                  `@font-face{font-family:'Clash Display';src:url(/fonts/clash-display-${w}.woff2) format('woff2');font-weight:${w};font-style:normal;font-display:swap}`,
              )
              .join(''),
          }}
        />
        {/* Critical anti-FOUC: the dark loader covers the screen from the very
            first paint, so a navigation never flashes white before the main
            stylesheet finishes loading. */}
        <style
          dangerouslySetInnerHTML={{
            __html:
              '.loader{position:fixed;inset:0;z-index:9990;background:#111110;display:flex;align-items:center;justify-content:center}html{background:#111110}',
          }}
        />
        <noscript>
          {/* eslint-disable-next-line react/no-danger */}
          <style
            dangerouslySetInnerHTML={{
              __html:
                '.page{opacity:1!important}.loader,.cursor-dot,.cursor-ring{display:none!important}body.is-loading{overflow:auto;height:auto}',
            }}
          />
        </noscript>
      </head>
      <body>
        {children}
        {/* React Bits ClickSpark: amber sparks on the site's buttons, from one click-through layer. */}
        <GlobalSparks selector=":is(.resume-btn, .btn-pill, .submit-btn, .play-pause-btn):not(.rb-kit *)" colors={['#F9B646', '#e09a1f', '#ffd98a']} />
      </body>
    </html>
  );
}
