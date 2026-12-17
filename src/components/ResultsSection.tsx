import { useState } from 'react';
import type { MetricsPayload } from '../types/floodline';

interface ResultsSectionProps {
  metrics: MetricsPayload | null;
  metricsError: string | null;
  loading: boolean;
}

export function ResultsSection({ metrics, metricsError, loading }: ResultsSectionProps) {
  const [hoveredBar, setHoveredBar] = useState<string | null>(null);

  const testSplit = metrics?.splits.find((s) => s.id === 'test');
  const boliviaSplit = metrics?.splits.find((s) => s.id === 'bolivia');

  const iouChartRows =
    metrics?.splits.flatMap((split) =>
      split.models.map((m) => ({
        key: `${split.id}-${m.name}`,
        splitLabel: split.label,
        modelName: m.name.includes('Otsu') ? 'Otsu threshold' : 'U-Net',
        isUnet: !m.name.includes('Otsu'),
        iou: m.iou,
        f1: m.f1,
        precision: m.precision,
        recall: m.recall,
      }))
    ) ?? [];

  return (
    <section id="results" className="border-b border-[#C7D0C4] bg-[#EEF1EC] py-16 sm:py-20">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-[#43575E] uppercase">
            07 · Model Evaluation
          </p>
          <h2 className="mt-2 font-editorial text-3xl font-medium tracking-tight text-[#12262E] sm:text-4xl">
            Evaluating model performance
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#43575E] sm:text-lg">
            Comparison between the classical Otsu thresholding baseline and our trained ResNet-34
            U-Net across both the held-out Test split and the unseen Bolivia geographical region.
          </p>
        </div>

        {loading && (
          <div className="mt-8 border border-[#C7D0C4] bg-[#F6F8F4] p-6 text-sm text-[#43575E]">
            Loading numerical evaluation results...
          </div>
        )}

        {!loading && (metricsError || !metrics || metrics.splits.length === 0) && (
          <div className="mt-8 border border-[#C7D0C4] bg-[#F6F8F4] p-6">
            <h3 className="font-editorial text-xl font-medium text-[#12262E]">
              Evaluation metrics unavailable
            </h3>
            <p className="mt-2 text-sm text-[#43575E]">
              The numerical evaluation results have not yet been provided.
            </p>
          </div>
        )}

        {!loading && metrics && metrics.splits.length > 0 && (
          <div className="mt-10 space-y-10">
            {/* Two separate comparison tables: Test Set and Bolivia */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              {[testSplit, boliviaSplit].map((split) => {
                if (!split) return null;
                return (
                  <div
                    key={split.id}
                    className="border border-[#C7D0C4] bg-[#F6F8F4] p-5 sm:p-6"
                  >
                    <div className="border-b border-[#C7D0C4] pb-3">
                      <h3 className="font-editorial text-2xl font-medium text-[#12262E]">
                        {split.label}
                      </h3>
                      <p className="mt-1 text-sm text-[#43575E]">{split.description}</p>
                    </div>

                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full border-collapse text-left text-sm">
                        <thead>
                          <tr className="border-b border-[#C7D0C4] text-xs font-semibold text-[#43575E]">
                            <th className="py-2.5 pr-4">Model</th>
                            <th className="py-2.5 px-3 text-right">Precision</th>
                            <th className="py-2.5 px-3 text-right">Recall</th>
                            <th className="py-2.5 px-3 text-right">F1-score</th>
                            <th className="py-2.5 pl-3 text-right">IoU</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#C7D0C4]">
                          {split.models.map((row) => {
                            const isUnet = !row.name.toLowerCase().includes('otsu');
                            return (
                              <tr
                                key={row.rawLabel}
                                className={isUnet ? 'bg-[#EEF1EC]/60 font-medium' : ''}
                              >
                                <td className="py-3.5 pr-4 text-[#12262E]">{row.name}</td>
                                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#12262E]">
                                  {row.precision.toFixed(3)}
                                </td>
                                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#12262E]">
                                  {row.recall.toFixed(3)}
                                </td>
                                <td className="py-3.5 px-3 text-right font-mono tabular-nums text-[#12262E]">
                                  {row.f1.toFixed(3)}
                                </td>
                                <td
                                  className={`py-3.5 pl-3 text-right font-mono font-semibold tabular-nums ${
                                    isUnet ? 'text-[#9E1249]' : 'text-[#43575E]'
                                  }`}
                                >
                                  {row.iou.toFixed(3)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* IoU Comparison Bar Chart */}
            <div className="border border-[#C7D0C4] bg-[#F6F8F4] p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#C7D0C4] pb-4">
                <div>
                  <h3 className="font-editorial text-2xl font-medium text-[#12262E]">
                    Intersection over Union (IoU) comparison
                  </h3>
                  <p className="mt-1 text-sm text-[#43575E]">
                    IoU measures overlap between predicted water pixels and ground truth—penalising
                    both missed water and false alarms.
                  </p>
                </div>

                <div className="flex items-center gap-5 text-xs text-[#12262E]">
                  <span className="inline-flex items-center gap-2">
                    <span className="inline-block h-3 w-3 bg-[#C2185B]" aria-hidden="true" />
                    <span>U-Net (ResNet-34)</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="inline-block h-3 w-3 bg-[#647378]" aria-hidden="true" />
                    <span>Otsu threshold (baseline)</span>
                  </span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-8">
                  <svg
                    viewBox="0 0 640 240"
                    className="w-full"
                    role="img"
                    aria-label="Bar chart comparing IoU scores of Otsu threshold and U-Net across Test and Bolivia splits"
                  >
                    {/* Vertical gridlines */}
                    {[0, 0.2, 0.4, 0.6, 0.8, 1.0].map((tick) => {
                      const x = 195 + tick * 395;
                      return (
                        <g key={tick}>
                          <line
                            x1={x}
                            y1={20}
                            x2={x}
                            y2={198}
                            stroke="#D7DFD4"
                            strokeWidth="1"
                          />
                          <text
                            x={x}
                            y={216}
                            textAnchor="middle"
                            fill="#43575E"
                            fontSize="11"
                            fontFamily="IBM Plex Mono"
                          >
                            {tick.toFixed(1)}
                          </text>
                        </g>
                      );
                    })}

                    {/* Bars */}
                    {iouChartRows.map((bar, index) => {
                      const y = 28 + index * 42;
                      const width = Math.max(2, bar.iou * 395);
                      const isHovered = hoveredBar === bar.key;
                      return (
                        <g
                          key={bar.key}
                          onMouseEnter={() => setHoveredBar(bar.key)}
                          onMouseLeave={() => setHoveredBar(null)}
                          className="cursor-pointer"
                        >
                          <text
                            x={185}
                            y={y + 16}
                            textAnchor="end"
                            fill="#12262E"
                            fontSize="11.5"
                            fontFamily="Instrument Sans"
                            fontWeight={bar.isUnet ? '600' : '400'}
                          >
                            {bar.modelName} · {bar.splitLabel.replace(' (New Region)', '')}
                          </text>
                          <rect
                            x={195}
                            y={y}
                            width={width}
                            height={24}
                            fill={bar.isUnet ? '#C2185B' : '#647378'}
                            opacity={hoveredBar && !isHovered ? 0.65 : 1}
                          />
                          <text
                            x={195 + width + 8}
                            y={y + 16}
                            fill="#12262E"
                            fontSize="12"
                            fontFamily="IBM Plex Mono"
                            fontWeight="600"
                          >
                            {bar.iou.toFixed(3)}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Key empirical takeaways */}
                <div className="space-y-4 border-t border-[#C7D0C4] pt-5 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                  <div>
                    <p className="text-xs font-medium text-[#43575E]">Test set IoU gain</p>
                    <p className="mt-1 font-editorial text-4xl font-medium text-[#9E1249] tabular-nums">
                      +0.453
                    </p>
                    <p className="mt-1 text-sm text-[#43575E]">
                      U-Net (<span className="font-mono">0.663</span>) vs Otsu (
                      <span className="font-mono">0.210</span>). Otsu suffers severe false
                      positives (precision <span className="font-mono">0.228</span>).
                    </p>
                  </div>

                  <div className="border-t border-[#C7D0C4] pt-4">
                    <p className="text-xs font-medium text-[#43575E]">
                      Bolivia out-of-region IoU
                    </p>
                    <p className="mt-1 font-editorial text-4xl font-medium text-[#12262E] tabular-nums">
                      0.718
                    </p>
                    <p className="mt-1 text-sm text-[#43575E]">
                      Strong generalisation on a completely unseen geography with{' '}
                      <span className="font-mono">0.878</span> precision and{' '}
                      <span className="font-mono">0.836</span> F1-score.
                    </p>
                  </div>

                  <p className="border-t border-[#C7D0C4] pt-3 text-xs leading-relaxed text-[#43575E]">
                    Scope: {metrics.evaluationScope}.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
