import { ArrowRight } from 'lucide-react';

const DAMAGE_WORKFLOW = [
  {
    step: '01',
    title: 'Flood mask + Land-cover map',
    detail:
      'Combine the binary new-flood mask with 10 m ESA WorldCover land-cover classifications.',
  },
  {
    step: '02',
    title: 'Spatial overlay',
    detail:
      'Intersect co-registered flood pixels directly against agricultural, urban, and natural zones.',
  },
  {
    step: '03',
    title: 'Affected land-cover categories',
    detail:
      'Tabulate inundated hectares separately across cropland, built-up areas, and other land cover.',
  },
  {
    step: '04',
    title: 'Severity classification',
    detail:
      'Assign planning impact tiers (Low, Moderate, High, Severe) using affected area and exposure.',
  },
];

const SEVERITY_LEVELS = [
  { level: 'Low', tone: '#DCE4D9', text: '#12262E', note: 'Minimal non-critical inundation' },
  { level: 'Moderate', tone: '#E8D8BE', text: '#12262E', note: 'Localised cropland or fringe impact' },
  { level: 'High', tone: '#E8B8C7', text: '#12262E', note: 'Substantial agricultural or road exposure' },
  { level: 'Severe', tone: '#C2185B', text: '#EEF1EC', note: 'Extensive built-up or critical disruption' },
];

export function FutureAndFooterSection() {
  return (
    <>
      {/* Section 13: Damage mapping – Planned extension */}
      <section id="future-work" className="border-b border-[#C7D0C4] bg-[#EEF1EC] py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wider text-[#9E1249] uppercase">
              09 · Planned Future Work (Conceptual Extension)
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-medium tracking-tight text-[#12262E] sm:text-4xl">
              Damage mapping – Planned extension
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#43575E] sm:text-lg">
              Flood extent alone does not reveal socio-economic impact. In the next development
              stage, flood segmentation masks will be spatially overlaid with 10 m land-cover maps
              to estimate affected land area by category.
            </p>
          </div>

          {/* Workflow diagram */}
          <div className="mt-10 flex flex-col gap-3 lg:flex-row lg:items-stretch lg:gap-0">
            {DAMAGE_WORKFLOW.map((node, index) => (
              <div key={node.step} className="flex flex-col lg:flex-1 lg:flex-row lg:items-stretch">
                <div className="flex flex-1 flex-col justify-between border border-[#C7D0C4] bg-[#F6F8F4] p-5">
                  <div>
                    <span className="font-mono text-xs text-[#43575E] tabular-nums">
                      Stage {node.step}
                    </span>
                    <h3 className="mt-1.5 font-editorial text-xl font-medium text-[#12262E]">
                      {node.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#43575E]">{node.detail}</p>
                  </div>
                </div>
                {index < DAMAGE_WORKFLOW.length - 1 && (
                  <div
                    className="hidden items-center justify-center px-2 text-[#43575E] lg:flex"
                    aria-hidden="true"
                  >
                    <ArrowRight className="h-5 w-5" />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Conceptual land-cover spatial overlay illustration + severity levels */}
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="border border-[#C7D0C4] bg-[#F6F8F4] p-5 sm:p-6 lg:col-span-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#C7D0C4] pb-3">
                <h3 className="font-editorial text-xl font-medium text-[#12262E]">
                  Conceptual spatial overlay schematic
                </h3>
                <span className="font-mono text-xs text-[#9E1249]">
                  Not yet implemented — planned extension
                </span>
              </div>

              <div className="mt-4">
                <svg
                  viewBox="0 0 560 190"
                  className="w-full"
                  role="img"
                  aria-label="Conceptual illustration showing flood mask overlaid onto cropland, built-up areas, and other land-cover categories"
                >
                  {/* Layer 1: Land-cover grid */}
                  <text x="85" y="18" textAnchor="middle" fill="#12262E" fontSize="11" fontFamily="Instrument Sans" fontWeight="600">
                    1. Land-cover map
                  </text>
                  <rect x="20" y="28" width="130" height="120" fill="#DDE6D5" stroke="#12262E" strokeWidth="1" />
                  <rect x="20" y="28" width="76" height="68" fill="#B9CEAA" stroke="#43575E" strokeWidth="0.6" />
                  <rect x="96" y="28" width="54" height="68" fill="#CBD1D4" stroke="#43575E" strokeWidth="0.6" />
                  <rect x="20" y="96" width="130" height="52" fill="#E3E8DE" stroke="#43575E" strokeWidth="0.6" />
                  <text x="58" y="64" textAnchor="middle" fill="#12262E" fontSize="9.5" fontFamily="Instrument Sans">Cropland</text>
                  <text x="123" y="64" textAnchor="middle" fill="#12262E" fontSize="9.5" fontFamily="Instrument Sans">Built-up</text>
                  <text x="85" y="125" textAnchor="middle" fill="#43575E" fontSize="9.5" fontFamily="Instrument Sans">Other land cover</text>

                  {/* Plus sign */}
                  <text x="175" y="94" textAnchor="middle" fill="#12262E" fontSize="18" fontFamily="Instrument Sans">+</text>

                  {/* Layer 2: Flood mask */}
                  <text x="265" y="18" textAnchor="middle" fill="#12262E" fontSize="11" fontFamily="Instrument Sans" fontWeight="600">
                    2. Flood mask
                  </text>
                  <rect x="200" y="28" width="130" height="120" fill="#12262E" stroke="#12262E" strokeWidth="1" />
                  <path
                    d="M210 112 Q 250 56, 305 64 Q 320 88, 290 128 Q 245 140, 210 112 Z"
                    fill="#C2185B"
                  />
                  <text x="265" y="166" textAnchor="middle" fill="#43575E" fontSize="9.5" fontFamily="IBM Plex Mono">
                    New flood extent
                  </text>

                  {/* Arrow */}
                  <line x1="346" y1="88" x2="380" y2="88" stroke="#12262E" strokeWidth="1.8" />
                  <polygon points="384,88 376,83 376,93" fill="#12262E" />

                  {/* Layer 3: Spatial overlay */}
                  <text x="465" y="18" textAnchor="middle" fill="#12262E" fontSize="11" fontFamily="Instrument Sans" fontWeight="600">
                    3. Affected categories
                  </text>
                  <rect x="400" y="28" width="130" height="120" fill="#DDE6D5" stroke="#12262E" strokeWidth="1" />
                  <rect x="400" y="28" width="76" height="68" fill="#B9CEAA" stroke="#43575E" strokeWidth="0.6" />
                  <rect x="476" y="28" width="54" height="68" fill="#CBD1D4" stroke="#43575E" strokeWidth="0.6" />
                  <rect x="400" y="96" width="130" height="52" fill="#E3E8DE" stroke="#43575E" strokeWidth="0.6" />
                  <path
                    d="M410 112 Q 450 56, 505 64 Q 520 88, 490 128 Q 445 140, 410 112 Z"
                    fill="#C2185B"
                    fillOpacity="0.62"
                    stroke="#9E1249"
                    strokeWidth="1.5"
                  />
                  <text x="465" y="166" textAnchor="middle" fill="#43575E" fontSize="9.5" fontFamily="IBM Plex Mono">
                    Conceptual intersection
                  </text>
                </svg>
              </div>
            </div>

            <div className="flex flex-col justify-between border border-[#C7D0C4] bg-[#F6F8F4] p-5 sm:p-6 lg:col-span-5">
              <div>
                <h3 className="font-editorial text-xl font-medium text-[#12262E]">
                  Target land-cover classes & severity tiers
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-[#43575E]">
                  <li>
                    <strong className="text-[#12262E]">Cropland:</strong> Agricultural fields and
                    seasonal cultivation zones exposed to standing floodwater.
                  </li>
                  <li>
                    <strong className="text-[#12262E]">Built-up areas:</strong> Settlements,
                    housing clusters, and transport corridors intersecting flood polygons.
                  </li>
                  <li>
                    <strong className="text-[#12262E]">Other land-cover categories:</strong>{' '}
                    Grassland, shrubland, bare soil, and natural wetland margins.
                  </li>
                </ul>
              </div>

              <div className="mt-5 border-t border-[#C7D0C4] pt-4">
                <p className="text-xs font-semibold tracking-wider text-[#43575E] uppercase">
                  Proposed severity levels
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {SEVERITY_LEVELS.map((item) => (
                    <div
                      key={item.level}
                      className="border border-[#C7D0C4] p-2.5"
                      style={{ backgroundColor: item.tone, color: item.text }}
                    >
                      <p className="text-xs font-bold">{item.level}</p>
                      <p className="mt-0.5 text-[11px] leading-snug opacity-90">{item.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 14: Limitations and future improvements */}
      <section id="limitations" className="border-b border-[#C7D0C4] bg-[#E5EAE2] py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wider text-[#43575E] uppercase">
              10 · Scope & Roadmap
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-medium tracking-tight text-[#12262E] sm:text-4xl">
              Current limitations and next steps
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="border border-[#C7D0C4] bg-[#F6F8F4] p-6">
              <h3 className="font-editorial text-2xl font-medium text-[#12262E]">
                Current limitations
              </h3>
              <ul className="mt-4 divide-y divide-[#C7D0C4] text-sm leading-relaxed text-[#43575E]">
                <li className="py-3">
                  <strong className="text-[#12262E]">Relatively small dataset:</strong> Training is
                  limited to 446 hand-labelled chips across 11 flood events.
                </li>
                <li className="py-3">
                  <strong className="text-[#12262E]">Urban and hilly terrain errors:</strong>{' '}
                  Double-bounce reflections from buildings and radar shadows on steep slopes can
                  obscure or mimic water.
                </li>
                <li className="py-3">
                  <strong className="text-[#12262E]">Water-like smooth surfaces:</strong> Sand,
                  exposed flat soil, and airport runways produce low radar backscatter that can
                  resemble calm water.
                </li>
                <li className="py-3">
                  <strong className="text-[#12262E]">Extent does not measure damage:</strong>{' '}
                  Detecting surface water boundaries does not capture water depth, flow velocity,
                  or asset vulnerability.
                </li>
              </ul>
            </div>

            <div className="border border-[#C7D0C4] bg-[#F6F8F4] p-6">
              <h3 className="font-editorial text-2xl font-medium text-[#12262E]">Next steps</h3>
              <ul className="mt-4 divide-y divide-[#C7D0C4] text-sm leading-relaxed text-[#43575E]">
                <li className="py-3">
                  <strong className="text-[#12262E]">Pre-flood imagery for change detection:</strong>{' '}
                  Pair baseline pre-event SAR acquisitions with flood-time passes to isolate true
                  backscatter change.
                </li>
                <li className="py-3">
                  <strong className="text-[#12262E]">Integrate land-cover information:</strong>{' '}
                  Overlay ESA WorldCover layers onto U-Net flood masks.
                </li>
                <li className="py-3">
                  <strong className="text-[#12262E]">Estimate affected cropland and built-up areas:</strong>{' '}
                  Compute category-wise inundated area and severity tiers.
                </li>
                <li className="py-3">
                  <strong className="text-[#12262E]">Study flood duration:</strong> Track repeat
                  Sentinel-1 passes over multiple days to separate flash inundation from prolonged
                  submergence.
                </li>
                <li className="py-3">
                  <strong className="text-[#12262E]">Cross-region generalisation:</strong>{' '}
                  Expand evaluation across diverse climates, topography, and urban densities.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#12262E] py-12 text-[#EEF1EC]">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 border-b border-[#EEF1EC]/15 pb-8 md:grid-cols-2">
            <div>
              <p className="font-editorial text-2xl font-medium">Floodline | AquaSentry</p>
              <p className="mt-2 text-sm text-[#EEF1EC]/80 max-w-md">
                AI-Based Flood Detection and Damage Mapping Using Satellite Radar
              </p>
            </div>

            <div className="space-y-1.5 text-sm text-[#EEF1EC]/85 md:text-right">
              <p className="font-medium text-[#EEF1EC]">Team: AquaSentry</p>
              <p className="text-xs text-[#EEF1EC]/75">
                Satellite Radar Flood Detection Research
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#EEF1EC]/65">
            <p>Floodline Research Presentation · AquaSentry</p>
            <p className="font-mono">Sen1Floods11 · Sentinel-1 SAR · ResNet-34 U-Net</p>
          </div>
        </div>
      </footer>
    </>
  );
}
