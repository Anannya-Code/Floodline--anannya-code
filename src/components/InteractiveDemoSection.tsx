import { useEffect, useState, type ChangeEvent } from 'react';
import { Eye, EyeOff, Film, ImageOff, Layers, Map as MapIcon, ScanSearch, Upload } from 'lucide-react';
import { LeafletRegionMap } from './LeafletRegionMap';
import { LiveFloodDetector } from './LiveFloodDetector';
import { SatelliteImageFrame } from './SatelliteImageFrame';
import type {
  LocalSceneOverrides,
  SceneLayerKey,
  SceneRecord,
} from '../types/floodline';

interface InteractiveDemoSectionProps {
  scenes: SceneRecord[];
  localOverrides: LocalSceneOverrides;
  onUploadLayer: (sceneId: string, layer: SceneLayerKey, objectUrl: string) => void;
  onClearSceneOverrides: (sceneId: string) => void;
}

type DemoSectionMode = 'live' | 'video' | 'explorer';
type DemoViewMode = 'composite' | 'grid' | 'map';

interface LayerState {
  sar: boolean;
  trueWater: boolean;
  predictedWater: boolean;
  newFloodOnly: boolean;
  permanentWater: boolean;
}

function useImageProbe(src?: string) {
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
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setStatus(img.naturalWidth > 0 ? 'loaded' : 'missing');
    };
    img.onerror = () => {
      if (!cancelled) setStatus('missing');
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  return status;
}

export function InteractiveDemoSection({
  scenes,
  localOverrides,
  onUploadLayer,
  onClearSceneOverrides,
}: InteractiveDemoSectionProps) {
  const [selectedSceneId, setSelectedSceneId] = useState<string>(
    scenes[0]?.id ?? 'India_79637'
  );
  const [sectionMode, setSectionMode] = useState<DemoSectionMode>('live');
  const [viewMode, setViewMode] = useState<DemoViewMode>('composite');
  const [opacity, setOpacity] = useState<number>(75);
  const [showUploadDrawer, setShowUploadDrawer] = useState<boolean>(false);
  const [cursorCoords, setCursorCoords] = useState<{ px: number; py: number } | null>(null);

  const [layers, setLayers] = useState<LayerState>({
    sar: true,
    trueWater: false,
    predictedWater: false,
    newFloodOnly: true,
    permanentWater: false,
  });

  useEffect(() => {
    if (scenes.length > 0 && !scenes.some((s) => s.id === selectedSceneId)) {
      setSelectedSceneId(scenes[0].id);
    }
  }, [scenes, selectedSceneId]);

  const activeScene = scenes.find((s) => s.id === selectedSceneId) ?? scenes[0];
  const overrides = activeScene ? localOverrides[activeScene.id] ?? {} : {};

  const sarSrc = overrides.sar ?? activeScene?.images.sar;
  const trueSrc = overrides.trueWater ?? activeScene?.images.trueWater;
  const predSrc = overrides.predictedWater ?? activeScene?.images.predictedWater;
  const floodSrc = overrides.newFloodOnly ?? activeScene?.images.newFloodOnly;
  const permSrc = overrides.permanentWater ?? activeScene?.images.permanentWater;

  const sarStatus = useImageProbe(sarSrc);
  const trueStatus = useImageProbe(trueSrc);
  const predStatus = useImageProbe(predSrc);
  const floodStatus = useImageProbe(floodSrc);
  const permStatus = useImageProbe(permSrc);

  const handleToggle = (key: keyof LayerState) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleFileChange = (
    layer: SceneLayerKey,
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file || !activeScene) return;
    const url = URL.createObjectURL(file);
    onUploadLayer(activeScene.id, layer, url);
  };

  const anyVisibleLoaded =
    (layers.sar && sarStatus === 'loaded') ||
    (layers.trueWater && trueStatus === 'loaded') ||
    (layers.predictedWater && predStatus === 'loaded') ||
    (layers.newFloodOnly && floodStatus === 'loaded') ||
    (layers.permanentWater && permStatus === 'loaded');

  const hasAnyOverride = Object.keys(overrides).length > 0;

  return (
    <section id="demo" className="border-b border-[#C7D0C4] bg-[#E5EAE2] py-16 sm:py-20">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wider text-[#43575E] uppercase">
              08 · Interactive GIS Demonstration
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-medium tracking-tight text-[#12262E] sm:text-4xl">
              Explore the satellite scenes
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#43575E] sm:text-lg">
              Drop a Sentinel-1 SAR image to run live flood detection in the browser, watch the
              demo walkthrough video, or inspect Sen1Floods11 sample scenes and geographic maps.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Interactive demo modes">
            <button
              type="button"
              role="tab"
              aria-selected={sectionMode === 'live'}
              onClick={() => setSectionMode('live')}
              className={`inline-flex min-h-[42px] items-center gap-2 border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                sectionMode === 'live'
                  ? 'border-[#12262E] bg-[#12262E] text-[#EEF1EC]'
                  : 'border-[#C7D0C4] bg-[#F6F8F4] text-[#12262E] hover:border-[#12262E]'
              }`}
            >
              <ScanSearch className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Live flood detector</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={sectionMode === 'video'}
              onClick={() => setSectionMode('video')}
              className={`inline-flex min-h-[42px] items-center gap-2 border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                sectionMode === 'video'
                  ? 'border-[#12262E] bg-[#12262E] text-[#EEF1EC]'
                  : 'border-[#C7D0C4] bg-[#F6F8F4] text-[#12262E] hover:border-[#12262E]'
              }`}
            >
              <Film className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Demo video</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={sectionMode === 'explorer'}
              onClick={() => setSectionMode('explorer')}
              className={`inline-flex min-h-[42px] items-center gap-2 border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                sectionMode === 'explorer'
                  ? 'border-[#12262E] bg-[#12262E] text-[#EEF1EC]'
                  : 'border-[#C7D0C4] bg-[#F6F8F4] text-[#12262E] hover:border-[#12262E]'
              }`}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sen1Floods11 explorer</span>
            </button>
          </div>
        </div>

        {sectionMode === 'live' && (
          <div className="mt-8">
            <LiveFloodDetector />
          </div>
        )}

        {sectionMode === 'video' && (
          <div className="mt-8 border border-[#C7D0C4] bg-[#12262E]">
            <div className="relative aspect-video w-full overflow-hidden bg-[#0E1E24]">
              <video
                src="/assets/aistudio/Floodline_demo_video_81a93d20.mp4"
                controls
                playsInline
                preload="metadata"
                className="h-full w-full object-contain"
              >
                Your browser does not support embedded HTML5 video playback.
              </video>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF1EC]/15 px-4 py-3 text-xs text-[#EEF1EC]/85">
              <span>
                Demo walkthrough: uploading a Sentinel-1 SAR chip, U-Net inference, JRC permanent
                water removal, and flood area output.
              </span>
              <span className="font-mono text-[11px] text-[#EEF1EC]/70">
                MP4 · Interactive demo session
              </span>
            </div>
          </div>
        )}

        {sectionMode === 'explorer' && (
          <>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowUploadDrawer((prev) => !prev)}
                className="inline-flex min-h-[40px] items-center gap-2 border border-[#12262E] bg-[#F6F8F4] px-4 py-2 text-xs font-semibold text-[#12262E] transition-colors hover:bg-[#12262E] hover:text-[#EEF1EC]"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showUploadDrawer ? 'Hide local PNG loader' : 'Load local Colab PNGs'}</span>
              </button>
            </div>

            {/* Optional local file loader for live viva presentation */}
        {showUploadDrawer && activeScene && (
          <div className="mt-6 border border-[#C7D0C4] bg-[#F6F8F4] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C7D0C4] pb-3">
              <div>
                <h3 className="font-editorial text-lg font-medium text-[#12262E]">
                  Attach exported Colab PNG layers for {activeScene.displayName}
                </h3>
                <p className="text-xs text-[#43575E]">
                  Files remain strictly in your local browser memory for this presentation session.
                </p>
              </div>
              {hasAnyOverride && (
                <button
                  type="button"
                  onClick={() => onClearSceneOverrides(activeScene.id)}
                  className="border border-[#C7D0C4] bg-[#EEF1EC] px-3 py-1.5 text-xs font-medium text-[#12262E] hover:bg-[#DCE4D9]"
                >
                  Reset loaded files
                </button>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {(
                [
                  { key: 'sar', label: '1. SAR (VV)' },
                  { key: 'trueWater', label: '2. True water' },
                  { key: 'predictedWater', label: '3. Predicted water' },
                  { key: 'newFloodOnly', label: '4. New flood only' },
                  { key: 'permanentWater', label: '5. Permanent water (JRC)' },
                ] as const
              ).map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer flex-col justify-between border border-[#C7D0C4] bg-[#EEF1EC] p-3 text-xs hover:bg-[#DCE4D9]"
                >
                  <span className="font-semibold text-[#12262E]">{item.label}</span>
                  <span className="mt-1 font-mono text-[11px] text-[#43575E]">
                    {overrides[item.key] ? 'Loaded from disk' : 'Choose .png file'}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => handleFileChange(item.key, e)}
                    className="sr-only"
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Main GIS Split Console */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left GIS Control Column */}
          <aside className="flex flex-col justify-between border border-[#C7D0C4] bg-[#F6F8F4] p-5 lg:col-span-4">
            <div className="space-y-6">
              {/* Scene Selector */}
              <div>
                <label
                  htmlFor="scene-selector"
                  className="block text-xs font-semibold tracking-wider text-[#43575E] uppercase"
                >
                  Sample scene
                </label>
                <select
                  id="scene-selector"
                  value={selectedSceneId}
                  onChange={(e) => setSelectedSceneId(e.target.value)}
                  className="mt-2 min-h-[44px] w-full border border-[#12262E] bg-[#EEF1EC] px-3 py-2 text-sm font-medium text-[#12262E]"
                >
                  {scenes.map((scene) => (
                    <option key={scene.id} value={scene.id}>
                      {scene.displayName} — ~{scene.approxFloodedHectares.toFixed(1)} ha
                    </option>
                  ))}
                </select>
                {activeScene && (
                  <p className="mt-2 text-xs leading-relaxed text-[#43575E]">
                    {activeScene.description}
                  </p>
                )}
              </div>

              {/* Layer Visibility Controls */}
              <div className="border-t border-[#C7D0C4] pt-5">
                <p className="text-xs font-semibold tracking-wider text-[#43575E] uppercase">
                  Layer visibility
                </p>
                <div className="mt-3 space-y-2">
                  {(
                    [
                      {
                        key: 'sar',
                        label: 'Radar image (SAR VV)',
                        color: '#526066',
                        status: sarStatus,
                      },
                      {
                        key: 'trueWater',
                        label: 'True water (LabelHand)',
                        color: '#2A62C9',
                        status: trueStatus,
                      },
                      {
                        key: 'predictedWater',
                        label: 'Predicted water (U-Net)',
                        color: '#2A62C9',
                        status: predStatus,
                      },
                      {
                        key: 'newFloodOnly',
                        label: 'New flood only',
                        color: '#C2185B',
                        status: floodStatus,
                      },
                      {
                        key: 'permanentWater',
                        label: 'Permanent water (JRC)',
                        color: '#2A62C9',
                        status: permStatus,
                      },
                    ] as const
                  ).map((layer) => {
                    const active = layers[layer.key];
                    const available = layer.status === 'loaded';
                    return (
                      <button
                        key={layer.key}
                        type="button"
                        onClick={() => handleToggle(layer.key)}
                        aria-pressed={active}
                        className={`flex min-h-[42px] w-full items-center justify-between gap-3 border px-3 py-2 text-left text-xs transition-colors ${
                          active
                            ? 'border-[#12262E] bg-[#EEF1EC] text-[#12262E]'
                            : 'border-[#C7D0C4] bg-[#F6F8F4] text-[#43575E] hover:bg-[#EEF1EC]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="inline-block h-3 w-3 shrink-0 border border-[#12262E]/25"
                            style={{ backgroundColor: layer.color }}
                            aria-hidden="true"
                          />
                          <span className="truncate font-medium">{layer.label}</span>
                        </span>

                        <span className="flex items-center gap-2 shrink-0">
                          <span className="font-mono text-[10px] text-[#43575E]">
                            {available ? 'Ready' : 'No file'}
                          </span>
                          {active ? (
                            <Eye className="h-3.5 w-3.5 text-[#12262E]" aria-hidden="true" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5 text-[#43575E]" aria-hidden="true" />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Overlay Opacity Slider */}
              <div className="border-t border-[#C7D0C4] pt-5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="overlay-opacity-slider"
                    className="text-xs font-semibold tracking-wider text-[#43575E] uppercase"
                  >
                    Mask overlay opacity
                  </label>
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#12262E]">
                    {opacity}%
                  </span>
                </div>
                <input
                  id="overlay-opacity-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={opacity}
                  onChange={(e) => setOpacity(Number(e.target.value))}
                  className="mt-2.5 w-full accent-[#C2185B] cursor-pointer"
                />
              </div>
            </div>

            {/* Large Flooded Area Readout + Legend */}
            <div className="mt-6 space-y-4 border-t border-[#C7D0C4] pt-5">
              <div className="border border-[#C7D0C4] bg-[#EEF1EC] p-4">
                <p className="text-xs font-medium text-[#43575E]">
                  Approximate new flooded area
                </p>
                <p className="mt-1 font-editorial text-5xl font-medium tracking-tight text-[#9E1249] tabular-nums">
                  {activeScene ? `${activeScene.approxFloodedHectares.toFixed(1)}` : '—'}{' '}
                  <span className="font-sans text-base font-medium text-[#12262E]">hectares</span>
                </p>
                <p className="mt-1 font-mono text-[11px] tabular-nums text-[#43575E]">
                  {activeScene
                    ? `${activeScene.approxFloodedPixels.toLocaleString()} flood pixels × 0.01 ha/px`
                    : ''}
                </p>
              </div>

              {/* Simple colour legend */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#12262E]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 bg-[#C2185B] border border-[#12262E]/25" />
                  Flood water
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 bg-[#2A62C9] border border-[#12262E]/25" />
                  Permanent water
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 bg-[#526066] border border-[#12262E]/25" />
                  Radar imagery
                </span>
              </div>
            </div>
          </aside>

          {/* Right Main GIS Viewport */}
          <div className="flex flex-col border border-[#C7D0C4] bg-[#F6F8F4] p-5 lg:col-span-8">
            {/* Viewport mode tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C7D0C4] pb-4">
              <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Explorer display modes">
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'composite'}
                  onClick={() => setViewMode('composite')}
                  className={`inline-flex min-h-[40px] items-center gap-2 border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    viewMode === 'composite'
                      ? 'border-[#12262E] bg-[#12262E] text-[#EEF1EC]'
                      : 'border-[#C7D0C4] bg-[#EEF1EC] text-[#12262E] hover:bg-[#DCE4D9]'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Composite overlay</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'grid'}
                  onClick={() => setViewMode('grid')}
                  className={`inline-flex min-h-[40px] items-center gap-2 border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    viewMode === 'grid'
                      ? 'border-[#12262E] bg-[#12262E] text-[#EEF1EC]'
                      : 'border-[#C7D0C4] bg-[#EEF1EC] text-[#12262E] hover:bg-[#DCE4D9]'
                  }`}
                >
                  <span>4-panel Colab view</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'map'}
                  onClick={() => setViewMode('map')}
                  className={`inline-flex min-h-[40px] items-center gap-2 border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    viewMode === 'map'
                      ? 'border-[#12262E] bg-[#12262E] text-[#EEF1EC]'
                      : 'border-[#C7D0C4] bg-[#EEF1EC] text-[#12262E] hover:bg-[#DCE4D9]'
                  }`}
                >
                  <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Geographic map</span>
                </button>
              </div>

              <span className="font-mono text-xs tabular-nums text-[#43575E]">
                {activeScene?.displayName} · 512 × 512 px
              </span>
            </div>

            {/* Viewport content */}
            <div className="mt-5 flex-1">
              {viewMode === 'composite' && (
                <div className="flex flex-col">
                  <div
                    className="relative aspect-square max-h-[520px] w-full overflow-hidden border border-[#C7D0C4] bg-[#12262E] cursor-crosshair"
                    onMouseMove={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const px = Math.min(
                        511,
                        Math.max(0, Math.round(((e.clientX - rect.left) / rect.width) * 512))
                      );
                      const py = Math.min(
                        511,
                        Math.max(0, Math.round(((e.clientY - rect.top) / rect.height) * 512))
                      );
                      setCursorCoords({ px, py });
                    }}
                    onMouseLeave={() => setCursorCoords(null)}
                  >
                    {anyVisibleLoaded ? (
                      <>
                        {layers.sar && sarStatus === 'loaded' && sarSrc && (
                          <img
                            src={sarSrc}
                            alt={`${activeScene?.displayName} SAR VV base layer`}
                            referrerPolicy="no-referrer"
                            className="absolute inset-0 h-full w-full object-contain"
                          />
                        )}
                        {layers.trueWater && trueStatus === 'loaded' && trueSrc && (
                          <img
                            src={trueSrc}
                            alt={`${activeScene?.displayName} true water overlay`}
                            referrerPolicy="no-referrer"
                            style={{ opacity: opacity / 100 }}
                            className="absolute inset-0 h-full w-full object-contain mix-blend-screen"
                          />
                        )}
                        {layers.predictedWater && predStatus === 'loaded' && predSrc && (
                          <img
                            src={predSrc}
                            alt={`${activeScene?.displayName} predicted water overlay`}
                            referrerPolicy="no-referrer"
                            style={{ opacity: opacity / 100 }}
                            className="absolute inset-0 h-full w-full object-contain mix-blend-screen"
                          />
                        )}
                        {layers.permanentWater && permStatus === 'loaded' && permSrc && (
                          <img
                            src={permSrc}
                            alt={`${activeScene?.displayName} JRC permanent water overlay`}
                            referrerPolicy="no-referrer"
                            style={{ opacity: opacity / 100 }}
                            className="absolute inset-0 h-full w-full object-contain mix-blend-screen"
                          />
                        )}
                        {layers.newFloodOnly && floodStatus === 'loaded' && floodSrc && (
                          <img
                            src={floodSrc}
                            alt={`${activeScene?.displayName} new flood only overlay`}
                            referrerPolicy="no-referrer"
                            style={{ opacity: opacity / 100 }}
                            className="absolute inset-0 h-full w-full object-contain mix-blend-screen"
                          />
                        )}
                      </>
                    ) : (
                      <div className="cartographic-grid-dark flex h-full w-full flex-col justify-between p-6 text-[#EEF1EC]">
                        <div className="flex items-center justify-between font-mono text-xs text-[#EEF1EC]/70">
                          <span>GIS LAYER COMPOSITOR</span>
                          <span>OPACITY: {opacity}%</span>
                        </div>

                        <div className="my-auto mx-auto max-w-md border border-[#EEF1EC]/20 bg-[#12262E]/95 p-6 text-center">
                          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center border border-[#EEF1EC]/25">
                            <ImageOff className="h-5 w-5 text-[#EEF1EC]/80" aria-hidden="true" />
                          </div>
                          <h4 className="font-editorial text-xl text-[#EEF1EC]">
                            Selected layer imagery unavailable
                          </h4>
                          <p className="mt-2 text-xs leading-relaxed text-[#EEF1EC]/75">
                            No real PNG files were found in{' '}
                            <code className="font-mono text-[#EEF1EC]">public/images/</code> for{' '}
                            <span className="font-semibold text-[#EEF1EC]">
                              {activeScene?.displayName}
                            </span>
                            . Use “Load local Colab PNGs” above to attach exported notebook images
                            without fabricating data.
                          </p>
                        </div>

                        <div className="flex items-center justify-between font-mono text-xs text-[#EEF1EC]/70">
                          <span>CHIP: 512 × 512 PX</span>
                          <span>10 M / PIXEL</span>
                        </div>
                      </div>
                    )}

                    {/* Subtle cartographic grid + pixel probe HUD */}
                    <div
                      className="pointer-events-none absolute inset-0 cartographic-grid-dark opacity-25"
                      aria-hidden="true"
                    />
                    {cursorCoords && (
                      <div className="pointer-events-none absolute bottom-3 left-3 border border-[#EEF1EC]/30 bg-[#12262E]/90 px-2.5 py-1 font-mono text-[11px] tabular-nums text-[#EEF1EC]">
                        px ({cursorCoords.px}, {cursorCoords.py}) ·{' '}
                        {(cursorCoords.px * 10).toLocaleString()} m,{' '}
                        {(cursorCoords.py * 10).toLocaleString()} m
                      </div>
                    )}
                  </div>
                </div>
              )}

              {viewMode === 'grid' && activeScene && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <SatelliteImageFrame
                    src={sarSrc}
                    alt={`${activeScene.displayName} SAR VV`}
                    label="1. SAR (VV)"
                    accentHex="#526066"
                    darkSurface
                    expectedPathLabel={activeScene.images.sar}
                  />
                  <SatelliteImageFrame
                    src={trueSrc}
                    alt={`${activeScene.displayName} True water`}
                    label="2. True water"
                    accentHex="#2A62C9"
                    expectedPathLabel={activeScene.images.trueWater}
                  />
                  <SatelliteImageFrame
                    src={predSrc}
                    alt={`${activeScene.displayName} Predicted water`}
                    label="3. Predicted water"
                    accentHex="#2A62C9"
                    expectedPathLabel={activeScene.images.predictedWater}
                  />
                  <SatelliteImageFrame
                    src={floodSrc}
                    alt={`${activeScene.displayName} New flood only`}
                    label="4. New flood only"
                    accentHex="#C2185B"
                    expectedPathLabel={activeScene.images.newFloodOnly}
                  />
                </div>
              )}

              {viewMode === 'map' && activeScene && (
                <LeafletRegionMap
                  sceneName={activeScene.displayName}
                  coordinates={activeScene.coordinates}
                />
              )}
            </div>
          </div>
        </div>
          </>
        )}
      </div>
    </section>
  );
}
