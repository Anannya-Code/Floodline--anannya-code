export type SceneLayerKey =
  | 'sar'
  | 'trueWater'
  | 'predictedWater'
  | 'newFloodOnly'
  | 'permanentWater';

export interface SceneCoordinates {
  lat: number;
  lng: number;
  zoom: number;
  isApproximateRegion: boolean;
  locationNote: string;
}

export interface SceneImages {
  sar: string;
  trueWater: string;
  predictedWater: string;
  newFloodOnly: string;
  permanentWater?: string;
}

export interface SceneRecord {
  id: string;
  displayName: string;
  region: string;
  split: string;
  sceneNameKnown: boolean;
  approxFloodedHectares: number;
  approxFloodedPixels: number;
  description: string;
  images: SceneImages;
  coordinates: SceneCoordinates | null;
}

export interface ScenesPayload {
  chipSizePx: number;
  pixelResolutionMeters: number;
  scenes: SceneRecord[];
}

export interface ModelMetricRow {
  name: string;
  rawLabel: string;
  precision: number;
  recall: number;
  f1: number;
  iou: number;
  accuracy?: number;
}

export interface EvaluationSplit {
  id: string;
  label: string;
  description: string;
  models: ModelMetricRow[];
}

export interface MetricsPayload {
  sourceFile: string;
  evaluationScope: string;
  dataset: string;
  splits: EvaluationSplit[];
}

export interface ResultsPayload {
  project: string;
  team: string;
  notebookSource: string;
  dataset: {
    name: string;
    handLabelledChips: number;
    floodEvents: number;
    chipDimensionsPx: string;
    spatialResolutionMeters: number;
    pixelAreaHectares: number;
    trainingCropPx: string;
    heldOutRegion: string;
  };
  modelConfig: {
    architecture: string;
    encoder: string;
    encoderWeights: string;
    inputChannels: string[];
    lossFunction: string;
    optimiser: string;
    learningRate: number;
    scheduler: string;
    batchSize: number;
    maxEpochs: number;
    earlyStopping: string;
    postProcessing: {
      threshold: number;
      minObjectSizePixels: number;
      morphologicalClosingDisk: number;
      permanentWaterMask: string;
    };
  };
}

export type LocalSceneOverrides = Record<string, Partial<Record<SceneLayerKey, string>>>;
