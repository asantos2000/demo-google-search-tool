export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  isError?: boolean;
}

export interface FileData {
  name: string;
  size: number;
  type: string;
  base64: string;
}

export enum UploadStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  READY = 'READY',
  ERROR = 'ERROR'
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  uploadStatus: UploadStatus;
  file: FileData | null;
}