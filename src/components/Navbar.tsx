import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Overview', href: '#overview' },
  { label: 'The problem', href: '#problem' },
  { label: 'Methodology', href: '#methodology' },
  { label: 'U-Net model', href: '#unet' },
  { label: 'Dataset', href: '#dataset' },
  { label: 'Results', href: '#results' },
  { label: 'Interactive demo', href: '#demo' },
  { label: 'Future work', href: '#future-work' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#C7D0C4] bg-[#EEF1EC]/95 backdrop-blur-[2px]">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-6 px-4 py-3 sm:px-6 lg:px-8">
        <a
          href="#overview"
          className="font-editorial text-xl font-semibold tracking-tight text-[#12262E] whitespace-nowrap shrink-0"
        >
          Floodline
        </a>

        <nav aria-label="Primary sections" className="hidden lg:flex items-center gap-5">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#43575E] transition-colors duration-150 hover:text-[#12262E] hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4 shrink-0">
          <span className="text-xs font-medium tracking-wide text-[#43575E] whitespace-nowrap shrink-0">
            AquaSentry
          </span>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#C7D0C4] bg-[#F6F8F4] text-[#12262E] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile sections"
          className="border-t border-[#C7D0C4] bg-[#F6F8F4] px-4 py-3 lg:hidden"
        >
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center border border-[#C7D0C4] bg-[#EEF1EC] px-3 text-sm font-medium text-[#12262E] whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
