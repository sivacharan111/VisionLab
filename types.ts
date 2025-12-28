
export enum MediaType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO'
}

export interface AnalysisState {
  isAnalyzing: boolean;
  result: string | null;
  error: string | null;
  progressMessage: string;
}

export interface MediaFile {
  file: File;
  previewUrl: string;
  type: MediaType;
  base64: string;
}
