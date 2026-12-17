import { SatelliteImageFrame } from './SatelliteImageFrame';
import type { LocalSceneOverrides, ResultsPayload, SceneRecord } from '../types/floodline';

interface DatasetAndOutputsSectionProps {
  resultsMeta?: ResultsPayload | null;
  scenes: SceneRecord[];
  scenesError?: string | null;
  localOverrides: LocalSceneOverrides;
}

export function DatasetAndOutputsSection({
  resultsMeta,
  scenes,
  scenesError,
  localOverrides,
}: DatasetAndOutputsSectionProps) {
  const ds = resultsMeta?.dataset;

  return (
    <>
      {/* Section 9: Dataset */}
      <section id="dataset" className="border-b border-[#C7D0C4] bg-[#EEF1EC] py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wider text-[#43575E] uppercase">
              05 · Dataset
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-medium tracking-tight text-[#12262E] sm:text-4xl">
              Satellite data behind the model
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#43575E] sm:text-lg">
              Floodline is trained and evaluated on the Sen1Floods11 hand-labelled Sentinel-1
              benchmark, paired with JRC Global Surface Water permanent water masks.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-px border border-[#C7D0C4] bg-[#C7D0C4] sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-[#F6F8F4] p-6 sm:p-7">
              <p className="font-editorial text-5xl font-medium tracking-tight text-[#12262E] tabular-nums sm:text-6xl">
                {ds?.handLabelledChips ?? 446}
              </p>
              <p className="mt-3 text-base font-semibold text-[#12262E]">
                Hand-labelled image chips
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#43575E]">
                Expert-annotated Sentinel-1 chips with pixel masks for water, land, and ignored
                no-data borders.
              </p>
            </div>

            <div className="bg-[#F6F8F4] p-6 sm:p-7">
              <p className="font-editorial text-5xl font-medium tracking-tight text-[#12262E] tabular-nums sm:text-6xl">
                {ds?.floodEvents ?? 11}
              </p>
              <p className="mt-3 text-base font-semibold text-[#12262E]">Flood events</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#43575E]">
                Geographically diverse flood events spanning riverine basins and coastal lowlands.
              </p>
            </div>

            <div className="bg-[#F6F8F4] p-6 sm:p-7">
              <p className="font-editorial text-4xl font-medium tracking-tight text-[#12262E] tabular-nums sm:text-5xl">
                {ds?.chipDimensionsPx ?? '512 × 512'}
              </p>
              <p className="mt-3 text-base font-semibold text-[#12262E]">Pixels per image chip</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#43575E]">
                10 m ground sampling distance (5.12 × 5.12 km); trained using random 256 × 256 crops
                with flips and 90° rotations.
              </p>
            </div>

            <div className="bg-[#F6F8F4] p-6 sm:p-7">
              <p className="font-editorial text-4xl font-medium tracking-tight text-[#9E1249] sm:text-5xl">
                {ds?.heldOutRegion ?? 'Bolivia'}
              </p>
              <p className="mt-3 text-base font-semibold text-[#12262E]">
                Held out from training
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#43575E]">
                Kept completely separate from training and validation splits to test generalisation
                on a new geographical region.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 10: Actual model outputs */}
      <section id="outputs" className="border-b border-[#C7D0C4] bg-[#E5EAE2] py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold tracking-wider text-[#43575E] uppercase">
                06 · Actual Model Outputs
              </p>
              <h2 className="mt-2 font-editorial text-3xl font-medium tracking-tight text-[#12262E] sm:text-4xl">
                Inside the flood detection results
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#43575E] sm:text-lg">
                Each sample scene displays four aligned outputs: the raw radar signal, ground-truth
                water, U-Net segmentation, and isolated new flood water after subtracting JRC
                permanent water.
              </p>
            </div>

            <a
              href="#demo"
              className="inline-flex min-h-[40px] items-center border border-[#12262E] bg-[#F6F8F4] px-4 py-2 text-xs font-semibold text-[#12262E] transition-colors hover:bg-[#12262E] hover:text-[#EEF1EC]"
            >
              Open interactive demo
            </a>
          </div>

          {scenesError ? (
            <div className="mt-8 border border-[#C7D0C4] bg-[#F6F8F4] p-6 text-sm text-[#43575E]">
              Scene catalogue is currently unavailable.
            </div>
          ) : (
            <div className="mt-10 space-y-10">
              {scenes.map((scene) => {
                const overrides = localOverrides[scene.id] ?? {};
                return (
                  <article
                    key={scene.id}
                    className="border border-[#C7D0C4] bg-[#F6F8F4] p-5 sm:p-6"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#C7D0C4] pb-4">
                      <div>
                        <p className="font-mono text-xs text-[#43575E]">
                          {scene.split} · {scene.region}
                        </p>
                        <h3 className="mt-1 font-editorial text-2xl font-medium text-[#12262E]">
                          {scene.displayName}
                        </h3>
                        <p className="mt-1 text-sm text-[#43575E] max-w-2xl">
                          {scene.description}
                        </p>
                      </div>

                      <div className="border border-[#C7D0C4] bg-[#EEF1EC] px-4 py-3 text-right">
                        <p className="text-xs font-medium text-[#43575E]">
                          Approximate flooded area (new flood only)
                        </p>
                        <p className="mt-0.5 font-editorial text-3xl font-medium text-[#9E1249] tabular-nums sm:text-4xl">
                          ~{scene.approxFloodedHectares.toFixed(1)}{' '}
                          <span className="font-sans text-sm font-medium text-[#12262E]">
                            hectares
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <SatelliteImageFrame
                        src={overrides.sar ?? scene.images.sar}
                        alt={`${scene.displayName} Sentinel-1 SAR VV grayscale image`}
                        label="1. SAR (VV)"
                        caption="Original grayscale Sentinel-1 radar backscatter."
                        accentHex="#526066"
                        darkSurface
                      />

                      <SatelliteImageFrame
                        src={overrides.trueWater ?? scene.images.trueWater}
                        alt={`${scene.displayName} ground-truth water mask`}
                        label="2. True water"
                        caption="Sen1Floods11 hand-labelled ground-truth water mask."
                        accentHex="#2A62C9"
                      />

                      <SatelliteImageFrame
                        src={overrides.predictedWater ?? scene.images.predictedWater}
                        alt={`${scene.displayName} U-Net predicted water mask`}
                        label="3. Predicted water"
                        caption="All-water segmentation predicted by the trained U-Net."
                        accentHex="#2A62C9"
                      />

                      <SatelliteImageFrame
                        src={overrides.newFloodOnly ?? scene.images.newFloodOnly}
                        alt={`${scene.displayName} new flood water only mask`}
                        label="4. New flood only"
                        caption="Resulting flood extent after removing JRC permanent water."
                        accentHex="#C2185B"
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
