export interface AnalysisResult {
  text: string;
  timestamp: number;
}

export interface ReviewConfig {
  focusArea: 'general' | 'dimensions' | 'tolerances' | 'standards';
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}