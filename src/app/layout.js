import "./globals.css";
import Head from "next/head";
import "../styles/globals.css"

export const metadata = { title: "Oryvia — Mailing Tool" };

export default function RootLayout({ children }) {
  const favPath = "/favicon.png";
  return (
    <html lang="en">
        <head>
        {/* PWA Manifest */}
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#000000" />
        
        {/* Mobile Web App Capable */}
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="WallPickr" />
        
        {/* Apple Icons */}
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <link rel="apple-touch-icon" sizes="192x192" href="/icon-192.png" />
        <link rel="apple-touch-icon" sizes="512x512" href="/icon-512.png" />
        
        {/* Favicon */}
        <link rel="icon" href="/favicon.ico" />
      </head>
      <Head>
        <link rel="icon" href={favPath} />
      </Head>
      <body>{children}</body>
    </html>
  );
}
