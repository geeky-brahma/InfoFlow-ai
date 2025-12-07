export interface FileWithContent {
  file: File;
  content: string;
  type: 'pdf' | 'txt' | 'other';
}

export enum ProcessingStatus {
  IDLE = 'IDLE',
  EXTRACTING = 'EXTRACTING',
  ANALYZING = 'ANALYZING',
  GENERATING = 'GENERATING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR',
}

export interface InfographicRequest {
  files: FileWithContent[];
  urls: string[];
  prompt: string;
}

export interface GenerationResult {
  html: string;
  summary?: string;
}
