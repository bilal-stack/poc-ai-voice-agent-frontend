import type { Metadata } from 'next';
import Script from 'next/script';

import { AppProviders } from '@/components/providers/app-providers';

import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'),
  title: {
    default: 'Tellgence Demo',
    template: '%s | Tellgence Demo',
  },
  description: 'Tellgence Demo Hub for banking, healthcare, NovaPay, and pressure washing live voice demos.',
  icons: {
    icon: '/favicon.png',
  },
  openGraph: {
    title: 'Tellgence Demo',
    description: 'Tellgence Demo Hub for banking, healthcare, NovaPay, and pressure washing live voice demos.',
    siteName: 'Tellgence',
    images: [
      {
        url: '/logo.png',
        width: 240,
        height: 60,
        alt: 'Tellgence',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tellgence Demo',
    description: 'Tellgence Demo Hub for banking, healthcare, NovaPay, and pressure washing live voice demos.',
    images: ['/logo.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full" suppressHydrationWarning>
        {/* Google Site Verification */}
        <meta name="google-site-verification" content="209Wg8RzBiZzb3UtVlxYmnJ6Be1ycJ__66zBvxCKhqs" />

        {/* Google Tag Manager */}
        <Script id="gtm-script" strategy="afterInteractive">
          {`
            (function(w,d,s,l,i){
              w[l]=w[l]||[];
              w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});
              var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
              j.async=true;
              j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
              f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-5HVLGZG5');
          `}
        </Script>

        {/* Google Analytics */}
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-D7472PNJG7" strategy="afterInteractive" />

        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];

            function gtag(){
              dataLayer.push(arguments);
            }

            gtag('js', new Date());
            gtag('config', 'G-D7472PNJG7');
          `}
        </Script>

        {/* GTM NoScript */}
        <noscript>
          <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-5HVLGZG5" height="0" width="0" style={{ display: 'none', visibility: 'hidden' }} />
        </noscript>

        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
