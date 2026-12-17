import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProblemAndRadarSection } from './components/ProblemAndRadarSection';
import { MethodologyAndUNetSection } from './components/MethodologyAndUNetSection';
import { DatasetAndOutputsSection } from './components/DatasetAndOutputsSection';
import { ResultsSection } from './components/ResultsSection';
import { InteractiveDemoSection } from './components/InteractiveDemoSection';
import { FutureAndFooterSection } from './components/FutureAndFooterSection';
import type {
  LocalSceneOverrides,
  MetricsPayload,
  ResultsPayload,
  SceneLayerKey,
  SceneRecord,
  ScenesPayload,
} from './types/floodline';

export default function App() {
  const [scenes, setScenes] = useState<SceneRecord[]>([]);
  const [scenesError, setScenesError] = useState<string | null>(null);

  const [metrics, setMetrics] = useState<MetricsPayload | null>(null);
  const [metricsError, setMetricsError] = useState<string | null>(null);
  const [metricsLoading, setMetricsLoading] = useState<boolean>(true);

  const [resultsMeta, setResultsMeta] = useState<ResultsPayload | null>(null);
  const [localOverrides, setLocalOverrides] = useState<LocalSceneOverrides>({});

  useEffect(() => {
    let cancelled = false;

    async function fetchJsonWithFallback<T>(apiUrl: string, staticUrl: string): Promise<T> {
      try {
        const apiRes = await fetch(apiUrl);
        const contentType = apiRes.headers.get('content-type') ?? '';
        if (apiRes.ok && contentType.includes('application/json')) {
          return (await apiRes.json()) as T;
        }
      } catch {
        // Fall back to static JSON when running without Express backend
      }
      const staticRes = await fetch(staticUrl);
      if (!staticRes.ok) {
        throw new Error(`Could not fetch ${staticUrl}`);
      }
      return (await staticRes.json()) as T;
    }

    async function loadProjectData() {
      const [scenesRes, metricsRes, resultsRes] = await Promise.allSettled([
        fetchJsonWithFallback<ScenesPayload>('/api/scenes', '/data/scenes.json'),
        fetchJsonWithFallback<MetricsPayload>('/api/metrics', '/data/metrics.json'),
        fetchJsonWithFallback<ResultsPayload>('/api/results', '/data/results.json'),
      ]);

      if (cancelled) return;

      if (scenesRes.status === 'fulfilled') {
        setScenes(Array.isArray(scenesRes.value.scenes) ? scenesRes.value.scenes : []);
        setScenesError(null);
      } else {
        setScenesError('Could not fetch /data/scenes.json');
      }

      if (metricsRes.status === 'fulfilled') {
        setMetrics(metricsRes.value);
        setMetricsError(null);
      } else {
        setMetricsError('Could not fetch /data/metrics.json');
      }
      setMetricsLoading(false);

      if (resultsRes.status === 'fulfilled') {
        setResultsMeta(resultsRes.value);
      }
    }

    loadProjectData();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleUploadLayer = useCallback(
    (sceneId: string, layer: SceneLayerKey, objectUrl: string) => {
      setLocalOverrides((prev) => {
        const existingUrl = prev[sceneId]?.[layer];
        if (existingUrl && existingUrl.startsWith('blob:')) {
          URL.revokeObjectURL(existingUrl);
        }
        return {
          ...prev,
          [sceneId]: {
            ...prev[sceneId],
            [layer]: objectUrl,
          },
        };
      });
    },
    []
  );

  const handleClearSceneOverrides = useCallback((sceneId: string) => {
    setLocalOverrides((prev) => {
      const current = prev[sceneId];
      if (current) {
        Object.values(current).forEach((url) => {
          if (url && url.startsWith('blob:')) URL.revokeObjectURL(url);
        });
      }
      const next = { ...prev };
      delete next[sceneId];
      return next;
    });
  }, []);

  const featuredScene = scenes[0];

  return (
    <div className="min-h-screen bg-[#EEF1EC] text-[#12262E]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-[#12262E] focus:px-4 focus:py-2 focus:text-sm focus:text-[#EEF1EC]"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content">
        {/* 1. Project introduction */}
        <HeroSection heroScene={featuredScene} localOverrides={localOverrides} />

        {/* 2. Flood mapping problem & 3. Why radar imagery */}
        <ProblemAndRadarSection
          featuredScene={featuredScene}
          localOverrides={localOverrides}
        />

        {/* 4. Project methodology & 5. U-Net architecture */}
        <MethodologyAndUNetSection resultsMeta={resultsMeta} />

        {/* 6. Dataset & 7. Actual model outputs */}
        <DatasetAndOutputsSection
          resultsMeta={resultsMeta}
          scenes={scenes}
          scenesError={scenesError}
          localOverrides={localOverrides}
        />

        {/* 8. Model evaluation */}
        <ResultsSection
          metrics={metrics}
          metricsError={metricsError}
          loading={metricsLoading}
        />

        {/* 9. Interactive demonstration */}
        <InteractiveDemoSection
          scenes={scenes}
          localOverrides={localOverrides}
          onUploadLayer={handleUploadLayer}
          onClearSceneOverrides={handleClearSceneOverrides}
        />

        {/* 10. Planned damage mapping, 11. Limitations & next steps, 12. References, Footer */}
        <FutureAndFooterSection />
      </main>
    </div>
  );
}
