import { SatelliteImageFrame } from './SatelliteImageFrame';
import type { LocalSceneOverrides, SceneRecord } from '../types/floodline';

interface ProblemAndRadarSectionProps {
  featuredScene?: SceneRecord;
  localOverrides: LocalSceneOverrides;
}

export function ProblemAndRadarSection({
  featuredScene,
  localOverrides,
}: ProblemAndRadarSectionProps) {
  const sarSrc =
    (featuredScene && localOverrides[featuredScene.id]?.sar) || featuredScene?.images.sar;
  const floodSrc =
    (featuredScene && localOverrides[featuredScene.id]?.newFloodOnly) ||
    featuredScene?.images.newFloodOnly;

  return (
    <>
      {/* Section 5: The problem */}
      <section id="problem" className="border-b border-[#C7D0C4] bg-[#EEF1EC] py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wider text-[#43575E] uppercase">
              01 · The Problem
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-medium tracking-tight text-[#12262E] sm:text-4xl">
              Why flood mapping matters
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#43575E] sm:text-lg">
              Emergency response and post-event assessment depend on knowing exactly where water
              has spread—yet conventional observation methods struggle during active flood events.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Challenge 1 */}
            <article className="flex flex-col justify-between border border-[#C7D0C4] bg-[#F6F8F4] p-6">
              <div>
                <div className="mb-5 border border-[#C7D0C4] bg-[#EEF1EC] p-3">
                  <svg
                    viewBox="0 0 260 90"
                    className="h-24 w-full"
                    role="img"
                    aria-label="Rapid flood hydrograph peak schematic"
                  >
                    <line x1="16" y1="74" x2="244" y2="74" stroke="#C7D0C4" strokeWidth="1" />
                    <line x1="16" y1="16" x2="16" y2="74" stroke="#C7D0C4" strokeWidth="1" />
                    <path
                      d="M16 70 Q 65 68, 95 22 T 175 46 T 244 69"
                      fill="none"
                      stroke="#C2185B"
                      strokeWidth="2.5"
                    />
                    <rect
                      x="82"
                      y="14"
                      width="46"
                      height="60"
                      fill="#C2185B"
                      fillOpacity="0.1"
                      stroke="#C2185B"
                      strokeDasharray="3 3"
                      strokeWidth="1"
                    />
                    <text x="105" y="11" textAnchor="middle" fill="#12262E" fontSize="9" fontFamily="IBM Plex Mono">
                      Peak window
                    </text>
                  </svg>
                </div>
                <p className="font-mono text-xs text-[#43575E]">01 / Temporal urgency</p>
                <h3 className="mt-1.5 font-editorial text-xl font-medium text-[#12262E]">
                  Rapidly changing flood conditions make timely mapping important
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#43575E]">
                  Water levels rise and recede within hours to days. Delayed delineation leaves
                  first responders and relief planners without an accurate snapshot of peak
                  inundation.
                </p>
              </div>
            </article>

            {/* Challenge 2 */}
            <article className="flex flex-col justify-between border border-[#C7D0C4] bg-[#F6F8F4] p-6">
              <div>
                <div className="mb-5 border border-[#C7D0C4] bg-[#EEF1EC] p-3">
                  <svg
                    viewBox="0 0 260 90"
                    className="h-24 w-full"
                    role="img"
                    aria-label="Optical satellite blocked by cloud cover"
                  >
                    <rect x="24" y="10" width="28" height="10" fill="#12262E" />
                    <path
                      d="M52 28 Q 75 18, 98 28 Q 124 22, 145 32 Q 168 20, 196 32 Q 212 36, 198 46 L 56 46 Q 40 38, 52 28 Z"
                      fill="#D5DDD2"
                      stroke="#43575E"
                      strokeWidth="1.2"
                    />
                    <line x1="38" y1="20" x2="108" y2="38" stroke="#9E1249" strokeWidth="1.8" strokeDasharray="4 3" />
                    <line x1="104" y1="35" x2="112" y2="41" stroke="#9E1249" strokeWidth="1.8" />
                    <line x1="112" y1="35" x2="104" y2="41" stroke="#9E1249" strokeWidth="1.8" />
                    <line x1="16" y1="74" x2="244" y2="74" stroke="#2A62C9" strokeWidth="2" />
                    <text x="130" y="64" textAnchor="middle" fill="#43575E" fontSize="9" fontFamily="IBM Plex Mono">
                      Optical signal blocked by clouds
                    </text>
                  </svg>
                </div>
                <p className="font-mono text-xs text-[#43575E]">02 / Atmospheric obstruction</p>
                <h3 className="mt-1.5 font-editorial text-xl font-medium text-[#12262E]">
                  Optical satellite imagery can be obstructed by clouds
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#43575E]">
                  Severe floods occur during heavy monsoon storms and cyclones. Standard visible-light
                  satellites cannot see beneath dense cloud decks or operate reliably at night.
                </p>
              </div>
            </article>

            {/* Challenge 3 */}
            <article className="flex flex-col justify-between border border-[#C7D0C4] bg-[#F6F8F4] p-6">
              <div>
                <div className="mb-5 border border-[#C7D0C4] bg-[#EEF1EC] p-3">
                  <svg
                    viewBox="0 0 260 90"
                    className="h-24 w-full"
                    role="img"
                    aria-label="Isolated ground gauges vs broad river basin"
                  >
                    <path
                      d="M16 56 Q 70 40, 125 52 T 244 42"
                      fill="none"
                      stroke="#2A62C9"
                      strokeWidth="6"
                      strokeOpacity="0.28"
                    />
                    <path
                      d="M16 56 Q 70 40, 125 52 T 244 42"
                      fill="none"
                      stroke="#2A62C9"
                      strokeWidth="1.5"
                    />
                    <circle cx="58" cy="49" r="4" fill="#12262E" />
                    <circle cx="185" cy="49" r="4" fill="#12262E" />
                    <rect
                      x="92"
                      y="22"
                      width="76"
                      height="52"
                      fill="none"
                      stroke="#C2185B"
                      strokeDasharray="3 3"
                      strokeWidth="1.2"
                    />
                    <text x="130" y="16" textAnchor="middle" fill="#9E1249" fontSize="9" fontFamily="IBM Plex Mono">
                      Unmeasured basin gap
                    </text>
                  </svg>
                </div>
                <p className="font-mono text-xs text-[#43575E]">03 / Spatial coverage</p>
                <h3 className="mt-1.5 font-editorial text-xl font-medium text-[#12262E]">
                  Ground observations alone may not provide a complete picture
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#43575E]">
                  River gauges and field surveys capture isolated points and are often disrupted by
                  the flood itself, leaving wide agricultural and settlement basins unmapped.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Section 6: Why Sentinel-1 radar? */}
      <section id="radar" className="border-b border-[#C7D0C4] bg-[#E5EAE2] py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            {/* Left column: Physics & operational advantages */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#43575E] uppercase">
                  02 · Why Sentinel-1 Radar
                </p>
                <h2 className="mt-2 font-editorial text-3xl font-medium tracking-tight text-[#12262E] sm:text-4xl">
                  Seeing floods through clouds
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#43575E]">
                  Sentinel-1 carries an active C-band Synthetic Aperture Radar (SAR) sensor. Unlike
                  optical cameras, it transmits microwave pulses and measures the signal reflected
                  back from Earth’s surface.
                </p>
              </div>

              {/* Specular reflection explanation + diagram */}
              <div className="border border-[#C7D0C4] bg-[#F6F8F4] p-5">
                <h3 className="font-editorial text-lg font-medium text-[#12262E]">
                  Why smooth water appears dark in SAR imagery
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#43575E]">
                  Smooth open water behaves like a mirror at microwave wavelengths: most of the
                  radar pulse undergoes specular reflection away from the satellite, producing low
                  backscatter values (dark pixels). Rough land, crops, and buildings scatter energy
                  back toward the sensor (brighter pixels).
                </p>

                <div className="mt-4 border border-[#C7D0C4] bg-[#EEF1EC] p-3">
                  <svg
                    viewBox="0 0 360 120"
                    className="h-28 w-full"
                    role="img"
                    aria-label="Diagram comparing specular reflection over smooth water and diffuse backscatter over rough land"
                  >
                    {/* Satellite transmitter */}
                    <rect x="24" y="12" width="32" height="14" fill="#12262E" />
                    <text x="64" y="22" fill="#12262E" fontSize="9.5" fontFamily="Instrument Sans" fontWeight="600">
                      Sentinel-1 SAR
                    </text>

                    {/* Left surface: Smooth flood water */}
                    <line x1="16" y1="92" x2="174" y2="92" stroke="#C2185B" strokeWidth="3" />
                    <text x="95" y="109" textAnchor="middle" fill="#9E1249" fontSize="9.5" fontFamily="IBM Plex Mono">
                      Smooth water (dark VV)
                    </text>
                    <line x1="42" y1="26" x2="96" y2="90" stroke="#12262E" strokeWidth="1.5" />
                    <line x1="96" y1="90" x2="152" y2="26" stroke="#C2185B" strokeWidth="1.5" strokeDasharray="4 3" />
                    <polygon points="152,26 144,30 149,35" fill="#C2185B" />
                    <text x="128" y="45" fill="#9E1249" fontSize="8.5" fontFamily="Instrument Sans">
                      Reflected away
                    </text>

                    {/* Right surface: Rough land */}
                    <polyline
                      points="190,92 202,84 214,93 226,82 238,92 250,83 262,92 274,84 286,93 298,85 310,92 322,84 334,92"
                      fill="none"
                      stroke="#12262E"
                      strokeWidth="2"
                    />
                    <text x="262" y="109" textAnchor="middle" fill="#12262E" fontSize="9.5" fontFamily="IBM Plex Mono">
                      Rough land / vegetation (bright)
                    </text>
                    <line x1="56" y1="26" x2="255" y2="87" stroke="#12262E" strokeWidth="1.5" />
                    <line x1="255" y1="87" x2="64" y2="30" stroke="#2A62C9" strokeWidth="1.5" />
                    <polygon points="64,30 72,29 70,35" fill="#2A62C9" />
                    <text x="200" y="53" fill="#2A62C9" fontSize="8.5" fontFamily="Instrument Sans">
                      Backscattered to sensor
                    </text>
                  </svg>
                </div>
              </div>

              <dl className="divide-y divide-[#C7D0C4] border border-[#C7D0C4] bg-[#F6F8F4]">
                <div className="px-5 py-3.5">
                  <dt className="text-sm font-semibold text-[#12262E]">
                    Radar observations work through clouds
                  </dt>
                  <dd className="mt-1 text-sm text-[#43575E]">
                    C-band microwave pulses pass through cloud cover, haze, and light rain without
                    atmospheric occlusion.
                  </dd>
                </div>
                <div className="px-5 py-3.5">
                  <dt className="text-sm font-semibold text-[#12262E]">
                    Observations do not depend on sunlight
                  </dt>
                  <dd className="mt-1 text-sm text-[#43575E]">
                    Because Sentinel-1 supplies its own illumination, acquisitions remain consistent
                    across day and night passes.
                  </dd>
                </div>
                <div className="px-5 py-3.5">
                  <dt className="text-sm font-semibold text-[#12262E]">
                    Useful for flood monitoring during difficult weather conditions
                  </dt>
                  <dd className="mt-1 text-sm text-[#43575E]">
                    Enables reliable monitoring right when storm systems prevent optical satellites
                    from capturing usable imagery.
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right column: Side-by-side SAR (VV) and Flood mask comparison */}
            <div className="lg:col-span-7 border border-[#C7D0C4] bg-[#F6F8F4] p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#C7D0C4] pb-3">
                <div>
                  <h3 className="font-editorial text-xl font-medium text-[#12262E]">
                    Side-by-side radar & flood segmentation comparison
                  </h3>
                  <p className="mt-0.5 text-xs text-[#43575E]">
                    Scene: {featuredScene ? featuredScene.displayName : 'India_79637'} ·{' '}
                    {featuredScene
                      ? `Approx. ${featuredScene.approxFloodedHectares.toFixed(1)} hectares new flood`
                      : 'Approx. 4.4 hectares new flood'}
                  </p>
                </div>
                <a
                  href="#demo"
                  className="text-xs font-semibold text-[#12262E] underline underline-offset-4 hover:text-[#9E1249]"
                >
                  Inspect interactively
                </a>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <SatelliteImageFrame
                  src={sarSrc}
                  alt="Original Sentinel-1 SAR VV backscatter grayscale image"
                  label="Original Sentinel-1 SAR (VV)"
                  caption="Dark pixels indicate low radar backscatter from smooth water surfaces."
                  accentHex="#526066"
                  darkSurface
                />

                <SatelliteImageFrame
                  src={floodSrc}
                  alt="Corresponding flood water mask produced from U-Net output"
                  label="Corresponding flood water mask"
                  caption="Isolated flood extent after U-Net segmentation and permanent water removal."
                  accentHex="#C2185B"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
