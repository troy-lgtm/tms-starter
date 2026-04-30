import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

const BRAND = process.env.TMS_BRAND_NAME || 'Your Logistics Co';

export const metadata: Metadata = {
  title: `${BRAND} | Freight Portal`,
  description: 'Quote, book, and track freight shipments.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b border-[var(--border)]">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <Link href="/" className="font-semibold tracking-tight">
              {BRAND}
            </Link>
            <nav className="flex gap-6 text-sm text-neutral-400">
              <Link href="/quote" className="hover:text-white">Quote</Link>
              <Link href="/shipments" className="hover:text-white">Shipments</Link>
              <Link href="/bot" className="hover:text-white">Assistant</Link>
            </nav>
          </div>
        </header>
        <main className="max-w-6xl mx-auto px-6 py-10">{children}</main>
        <footer className="border-t border-[var(--border)] mt-20">
          <div className="max-w-6xl mx-auto px-6 py-6 text-xs text-neutral-500">
            Powered by the{' '}
            <a href="https://wearewarp.com" target="_blank" rel="noreferrer" className="underline hover:text-white">
              Warp freight network
            </a>
            .
          </div>
        </footer>
      </body>
    </html>
  );
}
