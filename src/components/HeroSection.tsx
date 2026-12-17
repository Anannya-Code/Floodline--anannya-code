import { useEffect, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import type { LocalSceneOverrides, SceneRecord } from '../types/floodline';

interface HeroSectionProps {
  heroScene?: SceneRecord;
  localOverrides: LocalSceneOverrides;
}

export function HeroSection({ heroScene, localOverrides }: HeroSectionProps) {
  const sarSrc =
    (heroScene && localOverrides[heroScene.id]?.sar) || heroScene?.images.sar;
  const floodSrc =
    (heroScene && localOverrides[heroScene.id]?.newFloodOnly) ||
    heroScene?.images.newFloodOnly;

  const [sarLoaded, setSarLoaded] = useState(false);
  const [floodLoaded, setFloodLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setSarLoaded(false);
    if (!sarSrc) return;
    const img = new Image();
    img.onload = () => {
      if (!cancelled && img.naturalWidth > 0) setSarLoaded(true);
    };
    img.onerror = () => {
      if (!cancelled) setSarLoaded(false);
    };
    img.src = sarSrc;
    return () => {
      cancelled = true;
    };
  }, [sarSrc]);

  useEffect(() => {
    let cancelled = false;
    setFloodLoaded(false);
    if (!floodSrc) return;
    const img = new Image();
    img.onload = () => {
      if (!cancelled && img.naturalWidth > 0) setFloodLoaded(true);
    };
    img.onerror = () => {
      if (!cancelled) setFloodLoaded(false);
    };
    img.src = floodSrc;
    return () => {
      cancelled = true;
    };
  }, [floodSrc]);

  return (
    <section
      id="overview"
      className="border-b border-[#C7D0C4] bg-[#EEF1EC] py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left side: Project title, thesis, team identifier, primary CTA */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#43575E] uppercase">
                AquaSentry
              </p>

              <h1 className="mt-3 font-editorial text-[clamp(2.75rem,5vw,4.25rem)] font-medium leading-[1.03] tracking-tight text-[#12262E]">
                Floodline
              </h1>

              <p className="mt-4 font-editorial text-xl leading-snug text-[#12262E] sm:text-2xl">
                AI-Based Flood Detection and Damage Mapping Using Satellite Radar
              </p>

              <p className="mt-5 max-w-[44ch] text-base leading-relaxed text-[#43575E] sm:text-lg">
                Turning satellite radar imagery into pixel-level flood maps using deep learning.
              </p>
            </div>

            <div className="mt-8 space-y-6">
              <div className="border-t border-[#C7D0C4] pt-5">
                <dl className="text-sm">
                  <div>
                    <dt className="text-xs font-medium text-[#43575E]">Team</dt>
                    <dd className="mt-0.5 text-base font-semibold text-[#12262E]">AquaSentry</dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="#problem"
                  className="inline-flex min-h-[44px] items-center gap-2.5 bg-[#12262E] px-6 py-3 text-sm font-semibold text-[#EEF1EC] transition-colors duration-150 hover:bg-[#1E3B46] whitespace-nowrap"
                >
                  <span>Explore the project</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Right side: Dominant Sentinel-1 SAR + Magenta flood mask viewport */}
          <div className="flex flex-col border border-[#C7D0C4] bg-[#12262E] text-[#EEF1EC] lg:col-span-7">
            {/* Top coordinate telemetry bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF1EC]/15 px-4 py-2.5 font-mono text-xs tabular-nums">
              <span className="font-medium text-[#EEF1EC]">
                {heroScene ? heroScene.displayName : 'India_79637'} · Sentinel-1 SAR (VV) + Flood Mask
              </span>
              <span className="text-[#EEF1EC]/75">
                {heroScene?.coordinates
                  ? `${heroScene.coordinates.lat.toFixed(2)}° N · ${heroScene.coordinates.lng.toFixed(2)}° E (approx.)`
                  : '512 × 512 px · 10 m resolution'}
              </span>
            </div>

            {/* Main satellite raster frame */}
            <div className="relative flex-1 min-h-[340px] sm:min-h-[420px] lg:min-h-[480px] overflow-hidden bg-[#0E1E24]">
              {sarLoaded && sarSrc ? (
                <>
                  <img
                    src={sarSrc}
                    alt="Sentinel-1 SAR VV radar backscatter image for sample scene"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  {floodLoaded && floodSrc && (
                    <img
                      src={floodSrc}
                      alt="Predicted new flood water segmentation overlay"
                      referrerPolicy="no-referrer"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-70 mix-blend-screen"
                    />
                  )}
                </>
              ) : (
                <div className="cartographic-grid-dark flex h-full w-full flex-col justify-between p-5 sm:p-8">
                  <div className="flex items-center justify-between font-mono text-[11px] text-[#EEF1EC]/65 tabular-nums">
                    <span>C-BAND SAR · VV POLARISATION</span>
                    <span>5.12 km × 5.12 km CHIP</span>
                  </div>

                  <div className="my-auto mx-auto max-w-md border border-[#EEF1EC]/20 bg-[#12262E]/90 p-6 text-center">
                    <p className="font-mono text-[11px] tracking-wider text-[#EEF1EC]/70 uppercase">
                      Sentinel-1 SAR · ResNet-34 U-Net
                    </p>
                    <p className="mt-2 font-editorial text-2xl text-[#EEF1EC]">
                      {heroScene ? heroScene.displayName : 'India_79637'}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#EEF1EC]/75">
                      Pixel-level flood segmentation isolating newly inundated land after
                      subtracting permanent surface water.
                    </p>
                    <a
                      href="#demo"
                      className="mt-5 inline-flex min-h-[40px] items-center border border-[#EEF1EC]/35 px-4 py-2 text-xs font-medium text-[#EEF1EC] transition-colors hover:bg-[#EEF1EC]/10"
                    >
                      Watch interactive walkthrough
                    </a>
                  </div>

                  <div className="flex items-center justify-between font-mono text-[11px] text-[#EEF1EC]/65 tabular-nums">
                    <span>SEN1FLOODS11 · JRC MASKED</span>
                    <span>
                      APPROX. FLOODED AREA:{' '}
                      {heroScene ? `${heroScene.approxFloodedHectares.toFixed(1)} HA` : '4.4 HA'}
                    </span>
                  </div>
                </div>
              )}

              {/* Subtle cartographic grid lines & corner coordinate markings */}
              <div
                className="pointer-events-none absolute inset-0 cartographic-grid-dark opacity-30"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute top-3 left-3 border-t border-l border-[#EEF1EC]/40 h-4 w-4"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute top-3 right-3 border-t border-r border-[#EEF1EC]/40 h-4 w-4"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute bottom-3 left-3 border-b border-l border-[#EEF1EC]/40 h-4 w-4"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute bottom-3 right-3 border-b border-r border-[#EEF1EC]/40 h-4 w-4"
                aria-hidden="true"
              />
            </div>

            {/* Bottom map legend & scale bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#EEF1EC]/15 px-4 py-3 text-xs">
              <div className="flex flex-wrap items-center gap-5">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-3 w-3 bg-[#C2185B] border border-[#EEF1EC]/30"
                    aria-hidden="true"
                  />
                  <span>Flood water (new)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-3 w-3 bg-[#2A62C9] border border-[#EEF1EC]/30"
                    aria-hidden="true"
                  />
                  <span>Permanent water (JRC)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-3 w-3 bg-[#647378] border border-[#EEF1EC]/30"
                    aria-hidden="true"
                  />
                  <span>SAR backscatter (VV)</span>
                </div>
              </div>

              <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums text-[#EEF1EC]/80">
                <span className="inline-block h-1.5 w-14 border-x border-b border-[#EEF1EC]/80" />
                <span>1 km scale</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
