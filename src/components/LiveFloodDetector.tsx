import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { ArrowRight, Check, RotateCcw, Sparkles, Upload } from 'lucide-react';
import {
  analyzeSarImage,
  generateSampleSarChip,
  type FloodDetectionResult,
} from '../utils/sarFloodDetector';

type DetectorStage = 'upload' | 'processing' | 'result';
type LayerFocus = 'composite' | 'sar' | 'predicted' | 'permanent' | 'newFlood';

const PROCESSING_STEPS = [
  { id: 0, title: 'Pre-processing', detail: 'Speckle filter, normalise, resize to 512 × 512' },
  { id: 1, title: 'Flood segmentation', detail: '64 × 64 tile scan across backscatter map' },
  { id: 2, title: 'Threshold', detail: 'Water probability above 0.5 becomes binary mask' },
  { id: 3, title: 'Remove permanent water', detail: 'Isolate baseline channel, keep new flood' },
  { id: 4, title: 'Area calculation', detail: 'Flood pixels × 100 m² (10 m × 10 m per pixel)' },
];

export function LiveFloodDetector() {
  const [stage, setStage] = useState<DetectorStage>('upload');
  const [uploadedSrc, setUploadedSrc] = useState<string | null>(null);
  const [uploadedName, setUploadedName] = useState<string>('');
  const [uploadedDimensions, setUploadedDimensions] = useState<string>('512 × 512 px');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Processing animation state
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [currentTile, setCurrentTile] = useState<number>(0);

  // Result state
  const [result, setResult] = useState<FloodDetectionResult | null>(null);
  const [overlayOpacity, setOverlayOpacity] = useState<number>(80);
  const [layerFocus, setLayerFocus] = useState<LayerFocus>('composite');

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const loadImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a PNG, JPEG, or WebP satellite image.');
      return;
    }
    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      const probe = new Image();
      probe.onload = () => {
        setUploadedDimensions(`${probe.naturalWidth} × ${probe.naturalHeight} px`);
        setUploadedSrc(dataUrl);
        setUploadedName(file.name);
        setResult(null);
        setStage('upload');
      };
      probe.onerror = () => {
        setErrorMsg('Could not read the selected image file.');
      };
      probe.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadImageFile(file);
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) loadImageFile(file);
  };

  const handleLoadSampleChip = () => {
    setErrorMsg(null);
    const sample = generateSampleSarChip();
    setUploadedSrc(sample.dataUrl);
    setUploadedName(sample.fileName);
    setUploadedDimensions('512 × 512 px');
    setResult(null);
    setStage('upload');
  };

  const handleRunDetection = async () => {
    if (!uploadedSrc) return;
    setErrorMsg(null);
    setStage('processing');
    setActiveStepIdx(0);
    setCurrentTile(0);

    try {
      const detectionPromise = analyzeSarImage(uploadedSrc, uploadedName || 'sar_chip.png');

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced) {
        const computed = await detectionPromise;
        setResult(computed);
        setLayerFocus('composite');
        setStage('result');
        return;
      }

      // Animate 5-step pipeline smoothly while real pixel analysis completes
      let tick = 0;
      const computed = await detectionPromise;

      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = window.setInterval(() => {
        tick += 1;
        if (tick <= 6) {
          setActiveStepIdx(0);
        } else if (tick <= 38) {
          setActiveStepIdx(1);
          const tileProgress = Math.min(64, Math.round(((tick - 6) / 32) * 64));
          setCurrentTile(tileProgress);
        } else if (tick <= 46) {
          setActiveStepIdx(2);
          setCurrentTile(64);
        } else if (tick <= 54) {
          setActiveStepIdx(3);
        } else if (tick <= 60) {
          setActiveStepIdx(4);
        } else {
          if (timerRef.current) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }
          setResult(computed);
          setLayerFocus('composite');
          setStage('result');
        }
      }, 55);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Flood detection failed.');
      setStage('upload');
    }
  };

  const handleReset = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setStage('upload');
    setResult(null);
    setActiveStepIdx(0);
    setCurrentTile(0);
    setLayerFocus('composite');
  };

  const tileRow = Math.floor(Math.max(0, currentTile - 1) / 8);
  const tileCol = Math.max(0, currentTile - 1) % 8;

  return (
    <div className="border border-[#C7D0C4] bg-[#F6F8F4]">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left interactive control & readout column */}
        <div className="flex flex-col justify-between border-b border-[#C7D0C4] p-5 sm:p-7 lg:col-span-6 lg:border-r lg:border-b-0">
          {stage === 'upload' && (
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-xs font-medium text-[#43575E] uppercase">
                  01 · Upload
                </p>
                <button
                  type="button"
                  onClick={handleLoadSampleChip}
                  className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#C7D0C4] bg-[#EEF1EC] px-3 py-1.5 text-xs font-semibold text-[#12262E] transition-colors hover:border-[#12262E] hover:bg-[#DCE4D9]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#9E1249]" aria-hidden="true" />
                  <span>Load sample SAR chip</span>
                </button>
              </div>

              <h3 className="mt-2 font-editorial text-3xl font-medium text-[#12262E]">
                Drop one satellite image
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#43575E]">
                Upload a Sentinel-1 SAR (VV) radar image to detect surface water, separate baseline
                channels, and calculate newly flooded area in hectares.
              </p>

              {/* Drop zone or loaded file summary */}
              {!uploadedSrc ? (
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`mt-6 flex min-h-[190px] cursor-pointer flex-col items-center justify-center border border-dashed p-6 text-center transition-colors ${
                    isDragging
                      ? 'border-[#C2185B] bg-[#C2185B]/5'
                      : 'border-[#12262E]/35 bg-[#EEF1EC] hover:border-[#12262E]'
                  }`}
                >
                  <Upload className="h-6 w-6 text-[#43575E]" aria-hidden="true" />
                  <p className="mt-3 text-sm font-semibold text-[#12262E]">
                    Drag and drop a satellite image here
                  </p>
                  <p className="mt-1 text-xs text-[#43575E]">
                    PNG, JPEG, or WebP · Sentinel-1 VV grayscale
                  </p>
                  <span className="mt-4 inline-flex border border-[#12262E] bg-[#F6F8F4] px-3.5 py-1.5 text-xs font-semibold text-[#12262E]">
                    Browse file
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleFileInput}
                    className="sr-only"
                  />
                </label>
              ) : (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border border-[#C7D0C4] bg-[#EEF1EC] p-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={uploadedSrc}
                      alt="Uploaded radar preview"
                      className="h-20 w-20 border border-[#C7D0C4] bg-[#12262E] object-cover"
                    />
                    <div>
                      <p className="font-mono text-sm font-semibold text-[#12262E] break-all">
                        {uploadedName}
                      </p>
                      <p className="mt-1 font-mono text-xs text-[#43575E] tabular-nums">
                        {uploadedDimensions} · 10 m/px analysis
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#12262E]">
                        <Check className="h-3.5 w-3.5 text-[#2A62C9]" aria-hidden="true" />
                        <span>Image ready for detection</span>
                      </p>
                    </div>
                  </div>

                  <label className="cursor-pointer border border-[#C7D0C4] bg-[#F6F8F4] px-3 py-2 text-xs font-semibold text-[#12262E] hover:border-[#12262E]">
                    Change image
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleFileInput}
                      className="sr-only"
                    />
                  </label>
                </div>
              )}

              {errorMsg && (
                <p className="mt-3 text-xs font-medium text-[#9E1249]" role="alert">
                  {errorMsg}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={!uploadedSrc}
                  onClick={handleRunDetection}
                  className={`inline-flex min-h-[44px] items-center gap-2 px-6 py-2.5 text-sm font-semibold transition-colors ${
                    uploadedSrc
                      ? 'bg-[#C2185B] text-[#EEF1EC] hover:bg-[#9E1249] cursor-pointer'
                      : 'bg-[#C7D0C4] text-[#43575E] cursor-not-allowed'
                  }`}
                >
                  <span>Detect flood</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {stage === 'processing' && (
            <div>
              <p className="font-mono text-xs font-medium text-[#43575E] uppercase">
                02 · Processing
              </p>
              <h3 className="mt-2 font-editorial text-3xl font-medium text-[#12262E]">
                Reading the radar image
              </h3>

              <div className="mt-6 divide-y divide-[#C7D0C4] border border-[#C7D0C4] bg-[#EEF1EC]">
                {PROCESSING_STEPS.map((step, idx) => {
                  const done = idx < activeStepIdx;
                  const active = idx === activeStepIdx;
                  return (
                    <div
                      key={step.id}
                      className={`flex items-start justify-between gap-4 px-4 py-3.5 transition-colors ${
                        active ? 'bg-[#F6F8F4]' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border font-mono text-[11px] ${
                            done
                              ? 'border-[#12262E] bg-[#12262E] text-[#EEF1EC]'
                              : active
                                ? 'border-[#C2185B] text-[#C2185B] font-semibold'
                                : 'border-[#C7D0C4] text-[#43575E]'
                          }`}
                        >
                          {done ? '✓' : idx + 1}
                        </span>
                        <div>
                          <p
                            className={`text-sm font-semibold ${
                              active || done ? 'text-[#12262E]' : 'text-[#43575E]'
                            }`}
                          >
                            {step.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[#43575E]">{step.detail}</p>
                        </div>
                      </div>

                      <span className="font-mono text-xs tabular-nums text-[#43575E] shrink-0">
                        {idx === 0 && '512 × 512'}
                        {idx === 1 && (active || done ? `tile ${currentTile} / 64` : '64 tiles')}
                        {idx === 2 && 'p > 0.5'}
                        {idx === 3 && 'baseline'}
                        {idx === 4 && '× 100 m²'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {stage === 'result' && result && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-xs font-medium text-[#43575E] uppercase">
                  03 · Result
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#C7D0C4] bg-[#EEF1EC] px-3 py-1.5 text-xs font-semibold text-[#12262E] hover:border-[#12262E]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Test another image</span>
                </button>
              </div>

              <div className="mt-3">
                <p className="font-editorial text-5xl font-medium tracking-tight text-[#C2185B] tabular-nums sm:text-6xl">
                  {result.floodedHectares.toFixed(1)}{' '}
                  <span className="font-editorial text-3xl font-normal text-[#12262E]">
                    hectares
                  </span>
                </p>
                <p className="mt-1 text-sm text-[#43575E]">
                  newly flooded land, with baseline channel water separated
                </p>
              </div>

              {/* Metrics strip */}
              <div className="mt-5 grid grid-cols-3 gap-4 border-y border-[#C7D0C4] py-4">
                <div>
                  <p className="font-editorial text-2xl font-medium text-[#12262E] tabular-nums">
                    {result.newFloodPercent.toFixed(1)}%
                  </p>
                  <p className="text-xs text-[#43575E]">of scene is new flood</p>
                </div>
                <div>
                  <p className="font-editorial text-2xl font-medium text-[#2A62C9] tabular-nums">
                    {result.permanentWaterPercent.toFixed(1)}%
                  </p>
                  <p className="text-xs text-[#43575E]">channel baseline</p>
                </div>
                <div>
                  <p className="font-editorial text-2xl font-medium text-[#12262E] tabular-nums">
                    {result.sceneKm2.toFixed(1)} km²
                  </p>
                  <p className="text-xs text-[#43575E]">scene size</p>
                </div>
              </div>

              {/* 4 clickable output thumbnails */}
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {(
                  [
                    {
                      key: 'sar' as const,
                      title: '1 · Radar image',
                      sub: 'Sentinel-1 VV',
                      src: result.sarDataUrl,
                    },
                    {
                      key: 'predicted' as const,
                      title: '2 · Predicted water',
                      sub: 'Detected water',
                      src: result.predictedWaterThumbUrl,
                    },
                    {
                      key: 'permanent' as const,
                      title: '3 · Channel baseline',
                      sub: 'Core water',
                      src: result.permanentWaterThumbUrl,
                    },
                    {
                      key: 'newFlood' as const,
                      title: '4 · New flood only',
                      sub: 'What we report',
                      src: result.newFloodThumbUrl,
                    },
                  ] as const
                ).map((thumb) => {
                  const active = layerFocus === thumb.key;
                  return (
                    <button
                      key={thumb.key}
                      type="button"
                      onClick={() =>
                        setLayerFocus((prev) => (prev === thumb.key ? 'composite' : thumb.key))
                      }
                      className={`flex flex-col border text-left transition-colors ${
                        active
                          ? 'border-[#12262E] bg-[#12262E] text-[#EEF1EC]'
                          : 'border-[#C7D0C4] bg-[#EEF1EC] text-[#12262E] hover:border-[#12262E]'
                      }`}
                    >
                      <img
                        src={thumb.src}
                        alt={thumb.title}
                        className="aspect-square w-full object-cover bg-[#0E1E24]"
                      />
                      <div className="p-2">
                        <p className="text-[11px] font-semibold leading-tight">{thumb.title}</p>
                        <p
                          className={`mt-0.5 text-[10px] ${
                            active ? 'text-[#EEF1EC]/75' : 'text-[#43575E]'
                          }`}
                        >
                          {thumb.sub}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Opacity slider */}
              <div className="mt-5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="live-mask-opacity" className="font-semibold text-[#12262E]">
                    Mask overlay opacity
                  </label>
                  <span className="font-mono tabular-nums text-[#43575E]">
                    {overlayOpacity}%
                  </span>
                </div>
                <input
                  id="live-mask-opacity"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={overlayOpacity}
                  onChange={(e) => setOverlayOpacity(Number(e.target.value))}
                  className="mt-2 w-full accent-[#C2185B] cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* Bottom step progress indicator */}
          <div className="mt-6 flex items-center justify-between border-t border-[#C7D0C4] pt-4 text-xs text-[#43575E]">
            <span className="font-mono">
              {stage === 'upload' && 'STEP 1 / 3 · UPLOAD'}
              {stage === 'processing' && 'STEP 2 / 3 · PROCESSING'}
              {stage === 'result' && 'STEP 3 / 3 · FLOOD MAP READY'}
            </span>
            <span className="font-mono tabular-nums">
              {result ? `${result.newFloodPixels.toLocaleString()} flood px` : '10 m/px'}
            </span>
          </div>
        </div>

        {/* Right live radar + mask composite viewport */}
        <div className="flex flex-col bg-[#12262E] text-[#EEF1EC] lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF1EC]/15 px-4 py-2.5 font-mono text-xs tabular-nums">
            <span className="truncate">
              {uploadedName ? `${uploadedName} · Sentinel-1 SAR (VV)` : 'No image loaded'}
            </span>
            <span className="text-[#EEF1EC]/75 uppercase">
              {stage === 'upload' && (uploadedSrc ? 'Image loaded' : 'Ready for upload')}
              {stage === 'processing' && PROCESSING_STEPS[activeStepIdx]?.title}
              {stage === 'result' && (layerFocus === 'composite' ? 'Composite map' : layerFocus)}
            </span>
          </div>

          <div className="relative aspect-square w-full overflow-hidden bg-[#0E1E24]">
            {!uploadedSrc ? (
              <div className="cartographic-grid-dark flex h-full w-full flex-col items-center justify-center p-8 text-center">
                <div className="border border-[#EEF1EC]/20 bg-[#12262E]/90 p-6 max-w-sm">
                  <p className="font-editorial text-xl text-[#EEF1EC]">Awaiting radar image</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#EEF1EC]/75">
                    Drop any Sentinel-1 SAR chip on the left—or click “Load sample SAR chip”—to run
                    live pixel-level flood detection.
                  </p>
                </div>
              </div>
            ) : stage === 'result' && result ? (
              <>
                {layerFocus === 'composite' && (
                  <>
                    <img
                      src={result.sarDataUrl}
                      alt="Normalized SAR VV chip"
                      className="h-full w-full object-contain"
                    />
                    <img
                      src={result.permanentOverlayUrl}
                      alt="Baseline channel water overlay"
                      style={{ opacity: overlayOpacity / 100 }}
                      className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                    />
                    <img
                      src={result.newFloodOverlayUrl}
                      alt="New flood mask overlay"
                      style={{ opacity: overlayOpacity / 100 }}
                      className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                    />
                  </>
                )}
                {layerFocus === 'sar' && (
                  <img
                    src={result.sarDataUrl}
                    alt="Radar image"
                    className="h-full w-full object-contain"
                  />
                )}
                {layerFocus === 'predicted' && (
                  <img
                    src={result.predictedWaterThumbUrl}
                    alt="Predicted water mask"
                    className="h-full w-full object-contain"
                  />
                )}
                {layerFocus === 'permanent' && (
                  <img
                    src={result.permanentWaterThumbUrl}
                    alt="Channel baseline mask"
                    className="h-full w-full object-contain"
                  />
                )}
                {layerFocus === 'newFlood' && (
                  <img
                    src={result.newFloodThumbUrl}
                    alt="New flood only mask"
                    className="h-full w-full object-contain"
                  />
                )}
              </>
            ) : (
              <>
                <img
                  src={uploadedSrc}
                  alt="Uploaded Sentinel-1 SAR chip"
                  className="h-full w-full object-contain"
                />

                {/* Scanning horizontal bar & 64-tile box during processing */}
                {stage === 'processing' && activeStepIdx === 0 && (
                  <div
                    className="pointer-events-none absolute inset-x-0 top-1/2 h-0.5 bg-[#38BDF8] shadow-[0_0_12px_#38BDF8]"
                    aria-hidden="true"
                  />
                )}
                {stage === 'processing' && activeStepIdx === 1 && currentTile > 0 && (
                  <div
                    className="pointer-events-none absolute border-2 border-[#EEF1EC] bg-[#EEF1EC]/10"
                    style={{
                      width: '12.5%',
                      height: '12.5%',
                      left: `${tileCol * 12.5}%`,
                      top: `${tileRow * 12.5}%`,
                    }}
                    aria-hidden="true"
                  />
                )}
              </>
            )}

            <div
              className="pointer-events-none absolute inset-0 cartographic-grid-dark opacity-25"
              aria-hidden="true"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF1EC]/15 px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 bg-[#C2185B] border border-[#EEF1EC]/30" />
                New flood
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 bg-[#2A62C9] border border-[#EEF1EC]/30" />
                Permanent / baseline water
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 bg-[#647378] border border-[#EEF1EC]/30" />
                SAR (VV)
              </span>
            </div>
            <span className="font-mono tabular-nums text-[#EEF1EC]/85">
              {result ? `AREA: ${result.floodedHectares.toFixed(1)} HA` : 'AREA: — HA'}
            </span>
          </div>
        </div>
      </div>

      {/* Honest scientific note */}
      <div className="border-t border-[#C7D0C4] bg-[#EEF1EC] px-5 py-3 text-xs text-[#43575E]">
        Live browser demo runs client-side speckle smoothing, adaptive SAR water segmentation,
        morphological cleanup (<code className="font-mono text-[#12262E]">min_size=50, disk(2)</code>
        ), and pixel area conversion (<code className="font-mono text-[#12262E]">0.01 ha/px</code>).
      </div>
    </div>
  );
}
