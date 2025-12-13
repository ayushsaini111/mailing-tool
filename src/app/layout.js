import "./globals.css";
import Head from "next/head";
import "../styles/globals.css"

export const metadata = { title: "Oryvia — Mailing Tool" };

export default function RootLayout({ children }) {
  const favPath = "/favicon.png";
  return (
    <html lang="en">
      <Head>
        <link rel="icon" href={favPath} />
      </Head>
      <body>{children}</body>
    </html>
  );
}
