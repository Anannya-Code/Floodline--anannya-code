import { useEffect, useState } from 'react';
import { Layers } from 'lucide-react';

interface SatelliteImageFrameProps {
  src?: string;
  alt: string;
  label: string;
  caption?: string;
  accentHex?: string;
  aspectClass?: string;
  showGrid?: boolean;
  darkSurface?: boolean;
  expectedPathLabel?: string;
}

export function SatelliteImageFrame({
  src,
  alt,
  label,
  caption,
  accentHex,
  aspectClass = 'aspect-square',
  showGrid = true,
  darkSurface = false,
}: SatelliteImageFrameProps) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'missing'>(
    src ? 'loading' : 'missing'
  );

  useEffect(() => {
    if (!src) {
      setStatus('missing');
      return;
    }

    let cancelled = false;
    setStatus('loading');

    const probe = new Image();
    probe.onload = () => {
      if (!cancelled) {
        setStatus(probe.naturalWidth > 0 ? 'loaded' : 'missing');
      }
    };
    probe.onerror = () => {
      if (!cancelled) {
        setStatus('missing');
      }
    };
    probe.src = src;

    return () => {
      cancelled = true;
    };
  }, [src]);

  const bgClass = darkSurface ? 'bg-[#12262E] text-[#EEF1EC]' : 'bg-[#E5EAE2] text-[#12262E]';
  const gridClass = darkSurface ? 'cartographic-grid-dark' : 'cartographic-grid';

  return (
    <figure className="flex flex-col border border-[#C7D0C4] bg-[#F6F8F4]">
      <div className="flex items-center justify-between gap-2 border-b border-[#C7D0C4] px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          {accentHex && (
            <span
              className="inline-block h-2.5 w-2.5 shrink-0 border border-[#12262E]/25"
              style={{ backgroundColor: accentHex }}
              aria-hidden="true"
            />
          )}
          <span className="truncate text-xs font-semibold tracking-wide text-[#12262E]">
            {label}
          </span>
        </div>
        <span className="font-mono text-[11px] tabular-nums text-[#43575E] shrink-0">
          512 × 512 px
        </span>
      </div>

      <div className={`relative w-full overflow-hidden ${aspectClass} ${bgClass}`}>
        {status === 'loaded' && src ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className={`relative flex h-full w-full flex-col justify-between p-4 ${gridClass}`}>
            <div className="flex items-center justify-between font-mono text-[11px] opacity-70">
              <span>SAR-C · 10 m/px</span>
              <span>{status === 'loading' ? 'Loading...' : 'Preview unavailable'}</span>
            </div>

            <div className="my-auto flex flex-col items-center text-center px-2">
              <div className="mb-2 flex h-9 w-9 items-center justify-center border border-current/25">
                <Layers className="h-4 w-4 opacity-75" aria-hidden="true" />
              </div>
              <p className="text-xs font-medium leading-relaxed max-w-[24ch]">
                {status === 'loading'
                  ? 'Loading satellite layer...'
                  : 'Satellite raster layer unavailable'}
              </p>
            </div>

            <div className="flex items-center justify-between font-mono text-[11px] opacity-65">
              <span>5.12 × 5.12 km</span>
              <span>EPSG:4326</span>
            </div>
          </div>
        )}

        {status === 'loaded' && showGrid && (
          <div
            className="pointer-events-none absolute inset-0 cartographic-grid-dark opacity-35"
            aria-hidden="true"
          />
        )}
      </div>

      {caption && (
        <figcaption className="border-t border-[#C7D0C4] px-3 py-2 text-xs leading-relaxed text-[#43575E]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
