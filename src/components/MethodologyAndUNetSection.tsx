import { useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import type { ResultsPayload } from '../types/floodline';

interface MethodologyAndUNetSectionProps {
  resultsMeta?: ResultsPayload | null;
}

const PIPELINE_STEPS = [
  {
    step: '01',
    title: 'Sentinel-1 SAR imagery',
    detail:
      'Dual-polarisation VV and VH backscatter bands in decibels (dB) at 10 m spatial resolution from Sen1Floods11 chips.',
  },
  {
    step: '02',
    title: 'Pre-processing',
    detail:
      'Invalid pixels masked (-1), VV and VH clipped to [-35, 5] dB and scaled to [0, 1], plus a normalised (VV − VH) difference band.',
  },
  {
    step: '03',
    title: 'U-Net deep learning segmentation',
    detail:
      'ResNet-34 U-Net predicts per-pixel water probabilities (> 0.5), refined by removing small objects (< 50 px) and morphological closing.',
  },
  {
    step: '04',
    title: 'Permanent water removal',
    detail:
      'Subtracts the JRC Global Surface Water (JRCWaterHand) mask so rivers, lakes, and reservoirs are excluded from flood totals.',
  },
  {
    step: '05',
    title: 'Flood area calculation and flood mapping',
    detail:
      'Converts remaining new-flood pixels (each 10 m × 10 m ≈ 0.01 hectare) into approximate flooded area and visual flood maps.',
  },
];

interface UnetStage {
  id: string;
  label: string;
  role: string;
  plainExplanation: string;
  technicalDetail: string;
}

const UNET_STAGES: UnetStage[] = [
  {
    id: 'input',
    label: '3-Channel SAR Input',
    role: 'Input Tensor',
    plainExplanation:
      'Feeds three complementary radar views of the same ground patch into the network so water boundaries stand out clearly.',
    technicalDetail: 'Shape: 3 × 256 × 256 (training crop) or 3 × 512 × 512 (inference) — [VV, VH, VV − VH].',
  },
  {
    id: 'encoder',
    label: 'ResNet-34 Encoder & Downsampling',
    role: 'Contracting Path',
    plainExplanation:
      'Progressively shrinks the image in spatial size while extracting increasingly rich patterns—from fine water edges to broad floodplains.',
    technicalDetail:
      'Pre-trained ImageNet ResNet-34 backbone reduces spatial dimensions across 5 resolution stages while increasing feature channels.',
  },
  {
    id: 'bottleneck',
    label: 'Bottleneck',
    role: 'Deepest Representation',
    plainExplanation:
      'Captures global context across the entire radar patch, helping distinguish true river overflow from isolated dark radar shadows.',
    technicalDetail:
      'Lowest spatial resolution, highest semantic channel depth (512 channels), bridging encoder contraction and decoder expansion.',
  },
  {
    id: 'skip',
    label: 'Skip Connections',
    role: 'Fine-Detail Bridges',
    plainExplanation:
      'Transfers crisp spatial outlines directly from early encoder layers to the decoder so coastlines and riverbanks stay sharp.',
    technicalDetail:
      'Concatenates multi-scale ResNet-34 encoder feature maps with corresponding upsampled decoder stages.',
  },
  {
    id: 'decoder',
    label: 'Decoder & Upsampling',
    role: 'Expanding Path',
    plainExplanation:
      'Rebuilds the compressed semantic features step by step back to the original 512 × 512 image resolution.',
    technicalDetail:
      'Successive upsampling blocks fuse coarse context with skip-connected high-resolution features.',
  },
  {
    id: 'output',
    label: 'Pixel-Level Output Mask',
    role: 'Segmentation Map',
    plainExplanation:
      'Assigns every single 10 m × 10 m pixel a probability of being water versus dry land.',
    technicalDetail:
      '1-channel logit map passed through sigmoid activation; thresholded at p > 0.5 before morphological cleanup.',
  },
];

export function MethodologyAndUNetSection({ resultsMeta }: MethodologyAndUNetSectionProps) {
  const [activeStageId, setActiveStageId] = useState<string>('skip');
  const activeStage =
    UNET_STAGES.find((stage) => stage.id === activeStageId) ?? UNET_STAGES[3];

  const cfg = resultsMeta?.modelConfig;

  return (
    <>
      {/* Section 7: Project methodology */}
      <section id="methodology" className="border-b border-[#C7D0C4] bg-[#EEF1EC] py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wider text-[#43575E] uppercase">
              03 · Project Methodology
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-medium tracking-tight text-[#12262E] sm:text-4xl">
              How Floodline works
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#43575E] sm:text-lg">
              An end-to-end pipeline transforming raw dual-polarisation Sentinel-1 radar chips into
              verified new-flood extent maps and hectare estimates.
            </p>
          </div>

          {/* 5-step horizontal pipeline on desktop, vertical on mobile */}
          <div className="mt-10 flex flex-col gap-3 lg:flex-row lg:items-stretch lg:gap-0">
            {PIPELINE_STEPS.map((item, idx) => (
              <div key={item.step} className="flex flex-col lg:flex-1 lg:flex-row lg:items-stretch">
                <article className="flex flex-1 flex-col justify-between border border-[#C7D0C4] bg-[#F6F8F4] p-5">
                  <div>
                    <span className="font-mono text-xs font-medium text-[#9E1249] tabular-nums">
                      Step {item.step}
                    </span>
                    <h3 className="mt-2 font-editorial text-xl font-medium leading-snug text-[#12262E]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#43575E]">{item.detail}</p>
                  </div>
                </article>

                {idx < PIPELINE_STEPS.length - 1 && (
                  <div
                    className="flex items-center justify-center py-1 text-[#43575E] lg:px-2 lg:py-0"
                    aria-hidden="true"
                  >
                    <ArrowRight className="hidden h-5 w-5 lg:block" />
                    <ArrowDown className="h-5 w-5 lg:hidden" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 8: U-Net model architecture */}
      <section id="unet" className="border-b border-[#C7D0C4] bg-[#E5EAE2] py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wider text-[#43575E] uppercase">
              04 · Deep Learning Architecture
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-medium tracking-tight text-[#12262E] sm:text-4xl">
              How the model detects flood water
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#43575E] sm:text-lg">
              Floodline uses a U-Net segmentation network built on a ResNet-34 encoder. Select any
              component in the diagram below to inspect its role.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Interactive scientific U-Net SVG diagram */}
            <div className="border border-[#C7D0C4] bg-[#F6F8F4] p-5 sm:p-6 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C7D0C4] pb-3">
                <h3 className="font-editorial text-lg font-medium text-[#12262E]">
                  U-Net encoder–decoder architecture with ResNet-34 backbone
                </h3>
                <span className="font-mono text-xs text-[#43575E]">
                  Click a block to inspect stage
                </span>
              </div>

              <div className="mt-4 overflow-x-auto">
                <svg
                  viewBox="0 0 760 320"
                  className="min-w-[620px] w-full"
                  role="img"
                  aria-label="U-Net architecture showing ResNet-34 encoder, downsampling, bottleneck, skip connections, decoder upsampling, and pixel-level segmentation output"
                >
                  <defs>
                    <marker
                      id="arrowHead"
                      markerWidth="7"
                      markerHeight="7"
                      refX="6"
                      refY="3.5"
                      orient="auto"
                    >
                      <polygon points="0 0, 7 3.5, 0 7" fill="#12262E" />
                    </marker>
                    <marker
                      id="skipArrow"
                      markerWidth="7"
                      markerHeight="7"
                      refX="6"
                      refY="3.5"
                      orient="auto"
                    >
                      <polygon points="0 0, 7 3.5, 0 7" fill="#2A62C9" />
                    </marker>
                  </defs>

                  {/* Path labels */}
                  <text x="190" y="22" textAnchor="middle" fill="#43575E" fontSize="11" fontFamily="Instrument Sans" fontWeight="600">
                    Encoder (Downsampling · ResNet-34)
                  </text>
                  <text x="545" y="22" textAnchor="middle" fill="#43575E" fontSize="11" fontFamily="Instrument Sans" fontWeight="600">
                    Decoder (Upsampling)
                  </text>

                  {/* Input block */}
                  <g
                    className="cursor-pointer"
                    onClick={() => setActiveStageId('input')}
                  >
                    <rect
                      x="18"
                      y="46"
                      width="56"
                      height="112"
                      fill={activeStageId === 'input' ? '#12262E' : '#EEF1EC'}
                      stroke="#12262E"
                      strokeWidth={activeStageId === 'input' ? 2.5 : 1.2}
                    />
                    <text
                      x="46"
                      y="96"
                      textAnchor="middle"
                      fill={activeStageId === 'input' ? '#EEF1EC' : '#12262E'}
                      fontSize="10"
                      fontFamily="IBM Plex Mono"
                      fontWeight="500"
                    >
                      SAR
                    </text>
                    <text
                      x="46"
                      y="112"
                      textAnchor="middle"
                      fill={activeStageId === 'input' ? '#EEF1EC' : '#43575E'}
                      fontSize="9"
                      fontFamily="IBM Plex Mono"
                    >
                      VV,VH
                    </text>
                    <text
                      x="46"
                      y="125"
                      textAnchor="middle"
                      fill={activeStageId === 'input' ? '#EEF1EC' : '#43575E'}
                      fontSize="9"
                      fontFamily="IBM Plex Mono"
                    >
                      VV−VH
                    </text>
                  </g>

                  <line x1="74" y1="102" x2="104" y2="102" stroke="#12262E" strokeWidth="1.5" markerEnd="url(#arrowHead)" />

                  {/* Encoder Stage 1 */}
                  <g className="cursor-pointer" onClick={() => setActiveStageId('encoder')}>
                    <rect
                      x="108"
                      y="46"
                      width="52"
                      height="112"
                      fill={activeStageId === 'encoder' ? '#12262E' : '#DCE4D9'}
                      stroke="#12262E"
                      strokeWidth={activeStageId === 'encoder' ? 2.5 : 1.2}
                    />
                    <text x="134" y="98" textAnchor="middle" fill={activeStageId === 'encoder' ? '#EEF1EC' : '#12262E'} fontSize="10" fontFamily="IBM Plex Mono">
                      E1
                    </text>
                    <text x="134" y="114" textAnchor="middle" fill={activeStageId === 'encoder' ? '#EEF1EC' : '#43575E'} fontSize="9" fontFamily="IBM Plex Mono">
                      256²
                    </text>
                  </g>

                  {/* Downsample arrow 1 */}
                  <line x1="160" y1="128" x2="184" y2="148" stroke="#12262E" strokeWidth="1.5" markerEnd="url(#arrowHead)" />

                  {/* Encoder Stage 2 */}
                  <g className="cursor-pointer" onClick={() => setActiveStageId('encoder')}>
                    <rect
                      x="186"
                      y="108"
                      width="50"
                      height="84"
                      fill={activeStageId === 'encoder' ? '#12262E' : '#DCE4D9'}
                      stroke="#12262E"
                      strokeWidth={activeStageId === 'encoder' ? 2.5 : 1.2}
                    />
                    <text x="211" y="148" textAnchor="middle" fill={activeStageId === 'encoder' ? '#EEF1EC' : '#12262E'} fontSize="10" fontFamily="IBM Plex Mono">
                      E2
                    </text>
                    <text x="211" y="163" textAnchor="middle" fill={activeStageId === 'encoder' ? '#EEF1EC' : '#43575E'} fontSize="9" fontFamily="IBM Plex Mono">
                      128²
                    </text>
                  </g>

                  {/* Downsample arrow 2 */}
                  <line x1="236" y1="176" x2="260" y2="196" stroke="#12262E" strokeWidth="1.5" markerEnd="url(#arrowHead)" />

                  {/* Encoder Stage 3 */}
                  <g className="cursor-pointer" onClick={() => setActiveStageId('encoder')}>
                    <rect
                      x="262"
                      y="168"
                      width="48"
                      height="62"
                      fill={activeStageId === 'encoder' ? '#12262E' : '#DCE4D9'}
                      stroke="#12262E"
                      strokeWidth={activeStageId === 'encoder' ? 2.5 : 1.2}
                    />
                    <text x="286" y="196" textAnchor="middle" fill={activeStageId === 'encoder' ? '#EEF1EC' : '#12262E'} fontSize="10" fontFamily="IBM Plex Mono">
                      E3
                    </text>
                    <text x="286" y="211" textAnchor="middle" fill={activeStageId === 'encoder' ? '#EEF1EC' : '#43575E'} fontSize="9" fontFamily="IBM Plex Mono">
                      64²
                    </text>
                  </g>

                  {/* Downsample arrow 3 to Bottleneck */}
                  <line x1="310" y1="222" x2="338" y2="246" stroke="#12262E" strokeWidth="1.5" markerEnd="url(#arrowHead)" />

                  {/* Bottleneck */}
                  <g className="cursor-pointer" onClick={() => setActiveStageId('bottleneck')}>
                    <rect
                      x="342"
                      y="234"
                      width="76"
                      height="48"
                      fill={activeStageId === 'bottleneck' ? '#C2185B' : '#12262E'}
                      stroke="#12262E"
                      strokeWidth="1.5"
                    />
                    <text x="380" y="256" textAnchor="middle" fill="#EEF1EC" fontSize="10" fontFamily="Instrument Sans" fontWeight="600">
                      Bottleneck
                    </text>
                    <text x="380" y="271" textAnchor="middle" fill="#EEF1EC" fontSize="9" fontFamily="IBM Plex Mono">
                      512 ch · deep
                    </text>
                  </g>

                  {/* Upsample arrow 1 */}
                  <line x1="418" y1="246" x2="446" y2="222" stroke="#12262E" strokeWidth="1.5" markerEnd="url(#arrowHead)" />

                  {/* Decoder Stage 3 */}
                  <g className="cursor-pointer" onClick={() => setActiveStageId('decoder')}>
                    <rect
                      x="450"
                      y="168"
                      width="48"
                      height="62"
                      fill={activeStageId === 'decoder' ? '#12262E' : '#E3EAF4'}
                      stroke="#2A62C9"
                      strokeWidth={activeStageId === 'decoder' ? 2.5 : 1.3}
                    />
                    <text x="474" y="196" textAnchor="middle" fill={activeStageId === 'decoder' ? '#EEF1EC' : '#12262E'} fontSize="10" fontFamily="IBM Plex Mono">
                      D3
                    </text>
                    <text x="474" y="211" textAnchor="middle" fill={activeStageId === 'decoder' ? '#EEF1EC' : '#43575E'} fontSize="9" fontFamily="IBM Plex Mono">
                      64²
                    </text>
                  </g>

                  {/* Upsample arrow 2 */}
                  <line x1="498" y1="184" x2="522" y2="164" stroke="#12262E" strokeWidth="1.5" markerEnd="url(#arrowHead)" />

                  {/* Decoder Stage 2 */}
                  <g className="cursor-pointer" onClick={() => setActiveStageId('decoder')}>
                    <rect
                      x="524"
                      y="108"
                      width="50"
                      height="84"
                      fill={activeStageId === 'decoder' ? '#12262E' : '#E3EAF4'}
                      stroke="#2A62C9"
                      strokeWidth={activeStageId === 'decoder' ? 2.5 : 1.3}
                    />
                    <text x="549" y="148" textAnchor="middle" fill={activeStageId === 'decoder' ? '#EEF1EC' : '#12262E'} fontSize="10" fontFamily="IBM Plex Mono">
                      D2
                    </text>
                    <text x="549" y="163" textAnchor="middle" fill={activeStageId === 'decoder' ? '#EEF1EC' : '#43575E'} fontSize="9" fontFamily="IBM Plex Mono">
                      128²
                    </text>
                  </g>

                  {/* Upsample arrow 3 */}
                  <line x1="574" y1="128" x2="598" y2="108" stroke="#12262E" strokeWidth="1.5" markerEnd="url(#arrowHead)" />

                  {/* Decoder Stage 1 */}
                  <g className="cursor-pointer" onClick={() => setActiveStageId('decoder')}>
                    <rect
                      x="600"
                      y="46"
                      width="52"
                      height="112"
                      fill={activeStageId === 'decoder' ? '#12262E' : '#E3EAF4'}
                      stroke="#2A62C9"
                      strokeWidth={activeStageId === 'decoder' ? 2.5 : 1.3}
                    />
                    <text x="626" y="98" textAnchor="middle" fill={activeStageId === 'decoder' ? '#EEF1EC' : '#12262E'} fontSize="10" fontFamily="IBM Plex Mono">
                      D1
                    </text>
                    <text x="626" y="114" textAnchor="middle" fill={activeStageId === 'decoder' ? '#EEF1EC' : '#43575E'} fontSize="9" fontFamily="IBM Plex Mono">
                      256²
                    </text>
                  </g>

                  <line x1="652" y1="102" x2="682" y2="102" stroke="#12262E" strokeWidth="1.5" markerEnd="url(#arrowHead)" />

                  {/* Output Mask */}
                  <g className="cursor-pointer" onClick={() => setActiveStageId('output')}>
                    <rect
                      x="686"
                      y="46"
                      width="56"
                      height="112"
                      fill={activeStageId === 'output' ? '#9E1249' : '#C2185B'}
                      stroke="#12262E"
                      strokeWidth={activeStageId === 'output' ? 2.5 : 1.2}
                    />
                    <text x="714" y="96" textAnchor="middle" fill="#EEF1EC" fontSize="10" fontFamily="IBM Plex Mono" fontWeight="600">
                      Mask
                    </text>
                    <text x="714" y="112" textAnchor="middle" fill="#EEF1EC" fontSize="9" fontFamily="IBM Plex Mono">
                      Water
                    </text>
                    <text x="714" y="125" textAnchor="middle" fill="#EEF1EC" fontSize="9" fontFamily="IBM Plex Mono">
                      p &gt; 0.5
                    </text>
                  </g>

                  {/* Skip Connections (clickable) */}
                  <g className="cursor-pointer" onClick={() => setActiveStageId('skip')}>
                    <line
                      x1="160"
                      y1="72"
                      x2="594"
                      y2="72"
                      stroke="#2A62C9"
                      strokeWidth={activeStageId === 'skip' ? 2.8 : 1.8}
                      strokeDasharray="6 4"
                      markerEnd="url(#skipArrow)"
                    />
                    <line
                      x1="236"
                      y1="136"
                      x2="518"
                      y2="136"
                      stroke="#2A62C9"
                      strokeWidth={activeStageId === 'skip' ? 2.8 : 1.8}
                      strokeDasharray="6 4"
                      markerEnd="url(#skipArrow)"
                    />
                    <line
                      x1="310"
                      y1="194"
                      x2="444"
                      y2="194"
                      stroke="#2A62C9"
                      strokeWidth={activeStageId === 'skip' ? 2.8 : 1.8}
                      strokeDasharray="6 4"
                      markerEnd="url(#skipArrow)"
                    />
                    <rect x="316" y="59" width="128" height="22" fill="#F6F8F4" stroke="#2A62C9" strokeWidth="1" />
                    <text x="380" y="74" textAnchor="middle" fill="#2A62C9" fontSize="10" fontFamily="Instrument Sans" fontWeight="600">
                      Skip connections
                    </text>
                  </g>

                  {/* Bottom legend inside SVG */}
                  <text x="18" y="304" fill="#43575E" fontSize="10" fontFamily="IBM Plex Mono">
                    Downsampling: captures flood context · Skip connections: preserve spatial edges · Upsampling: restores pixel resolution
                  </text>
                </svg>
              </div>

              {/* Stage quick-select buttons for accessibility / keyboard users */}
              <div className="mt-4 flex flex-wrap gap-2 border-t border-[#C7D0C4] pt-4">
                {UNET_STAGES.map((stage) => {
                  const active = stage.id === activeStageId;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => setActiveStageId(stage.id)}
                      className={`min-h-[40px] border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'border-[#12262E] bg-[#12262E] text-[#EEF1EC]'
                          : 'border-[#C7D0C4] bg-[#EEF1EC] text-[#12262E] hover:bg-[#DCE4D9]'
                      }`}
                    >
                      {stage.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Stage explanation + exact model configuration */}
            <div className="flex flex-col justify-between gap-6 lg:col-span-4">
              {/* Interactive stage detail card */}
              <div className="border border-[#C7D0C4] bg-[#F6F8F4] p-5">
                <p className="font-mono text-xs text-[#2A62C9]">{activeStage.role}</p>
                <h3 className="mt-1 font-editorial text-2xl font-medium text-[#12262E]">
                  {activeStage.label}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#12262E]">
                  {activeStage.plainExplanation}
                </p>
                <p className="mt-3 border-t border-[#C7D0C4] pt-3 font-mono text-xs leading-relaxed text-[#43575E]">
                  {activeStage.technicalDetail}
                </p>
              </div>

              {/* Exact model configuration table */}
              <div className="border border-[#C7D0C4] bg-[#F6F8F4] p-5">
                <h3 className="font-editorial text-lg font-medium text-[#12262E]">
                  Model configuration
                </h3>
                <dl className="mt-3 divide-y divide-[#C7D0C4] text-sm">
                  <div className="flex items-baseline justify-between gap-4 py-2">
                    <dt className="text-[#43575E]">Encoder</dt>
                    <dd className="font-mono font-medium text-[#12262E] text-right">
                      {cfg?.encoder ?? 'ResNet-34'}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-2">
                    <dt className="text-[#43575E]">Loss function</dt>
                    <dd className="font-mono font-medium text-[#12262E] text-right">
                      {cfg?.lossFunction ?? 'Binary Cross-Entropy + Dice Loss'}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-2">
                    <dt className="text-[#43575E]">Optimiser</dt>
                    <dd className="font-mono font-medium text-[#12262E] text-right">
                      {cfg?.optimiser ?? 'Adam'}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-2">
                    <dt className="text-[#43575E]">Learning rate</dt>
                    <dd className="font-mono font-medium tabular-nums text-[#12262E] text-right">
                      {cfg?.learningRate ?? 0.001}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-2">
                    <dt className="text-[#43575E]">Batch size</dt>
                    <dd className="font-mono font-medium tabular-nums text-[#12262E] text-right">
                      {cfg?.batchSize ?? 16}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-2">
                    <dt className="text-[#43575E]">Maximum epochs</dt>
                    <dd className="font-mono font-medium tabular-nums text-[#12262E] text-right">
                      {cfg?.maxEpochs ?? 50}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-2">
                    <dt className="text-[#43575E]">Stopping rule</dt>
                    <dd className="font-mono font-medium text-[#12262E] text-right">
                      Early stopping
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
