import Link from "next/link";
import { Logo } from "@/components/common/Logo";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-[#0f172a] text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo inverted />
            <p className="max-w-xs text-sm leading-relaxed text-slate-400">
              Direct farm-to-home harvest pre-orders across 64 districts of Bangladesh.
            </p>
          </div>

          <div className="space-y-3.5">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-sky-400">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link href="/" className="hover:text-white">Home</Link></li>
              <li><Link href="/batches" className="hover:text-white">Open Harvest Batches</Link></li>
              <li><Link href="/assistant" className="hover:text-white">AI Assistant</Link></li>
              <li><Link href="/about" className="hover:text-white">How It Works</Link></li>
              <li><Link href="/register" className="hover:text-white">Join as Operator</Link></li>
            </ul>
          </div>

          <div className="space-y-3.5">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-sky-400">
              Harvests
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li><Link href="/batches?category=Fruit" className="hover:text-white">Rajshahi Mangoes</Link></li>
              <li><Link href="/batches?category=Rice%20%26%20Grain" className="hover:text-white">Dinajpur Lychee &amp; Rice</Link></li>
              <li><Link href="/batches?category=Honey%20%26%20Dairy" className="hover:text-white">Sundarbans Honey</Link></li>
              <li><Link href="/batches?category=Spice" className="hover:text-white">Hill Spices &amp; Vegetables</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-sky-400">
              Dhaka Hub
            </h3>
            <p className="text-sm leading-relaxed text-slate-300">
              House 14, Road 11, Banani
              <br />
              Dhaka 1213, Bangladesh
            </p>
            <div className="flex items-center gap-3 pt-1">
              {/* New X logo */}
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="SobujBox on X"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-white transition-colors hover:bg-sky-500"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="SobujBox on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-white transition-colors hover:bg-orange-500"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-400 sm:flex-row">
          <span>© {year} SobujBox Bangladesh. All rights reserved.</span>
          <span>Powered by SSLCommerz</span>
        </div>
      </div>
    </footer>
  );
}
