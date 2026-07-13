import './globals.css';

export const metadata = {
  title: 'Newt & Ollie',
  description: 'Habits, budget, and calendar for Darcy + Bryan',
  manifest: '/manifest.json',
};

export const viewport = {
  themeColor: '#faf8f5',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Newt & Ollie" />
      </head>
      <body>{children}</body>
    </html>
  );
}
