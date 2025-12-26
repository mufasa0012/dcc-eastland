
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import AdminLayout from './admin/layout';

export const metadata: Metadata = {
    title: 'Disciple of Christ Church | Eastland Parish',
    description: 'Welcome to the Disciple of Christ Church, Eastland Parish. Join us for worship and community.',
};

export default function RootLayout({
  children,
  params
}: Readonly<{
  children: React.ReactNode;
  params: { slug: string[] };
}>) {
  // This is a simple way to check if we are in an admin route.
  // A more robust solution might use route groups.
  const isAdminRoute = params.slug?.[0] === 'admin';

  return (
    <html lang="en" className="!scroll-smooth" data-scroll-behavior="smooth">
      <head>
        {/* Favicon and font links can remain in head */}
        <link rel="icon" href="/favicon.ico" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,700;1,7..72,400&family=Playfair+Display:wght@700;900&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body bg-background text-foreground antialiased">
        {isAdminRoute ? (
          <div className="flex flex-col min-h-screen">
            {children}
          </div>
        ) : (
          <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-grow">{children}</main>
            <Footer />
          </div>
        )}
        <Toaster />
      </body>
    </html>
  );
}
