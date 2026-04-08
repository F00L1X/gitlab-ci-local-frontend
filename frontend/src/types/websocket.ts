export type WSServerMessageType =
  | 'output'
  | 'status'
  | 'job_update'
  | 'error'
  | 'complete';

export interface WSServerMessage {
  type: WSServerMessageType;
  payload: unknown;
}

export interface WSOutputMessage extends WSServerMessage {
  type: 'output';
  payload: { data: string; stream?: 'stdout' | 'stderr' };
}

export interface WSStatusMessage extends WSServerMessage {
  type: 'status';
  payload: { status: 'running' | 'success' | 'failed' };
}

export interface WSJobUpdateMessage extends WSServerMessage {
  type: 'job_update';
  payload: {
    jobId: string;
    status: 'running' | 'success' | 'failed';
    name: string;
    stage: string;
  };
}

export interface WSErrorMessage extends WSServerMessage {
  type: 'error';
  payload: { message: string };
}

export interface WSCompleteMessage extends WSServerMessage {
  type: 'complete';
  payload: { exitCode: number };
}

export type WSClientMessageType = 'run' | 'stop' | 'ping';

export interface WSClientMessage {
  type: WSClientMessageType;
  payload?: unknown;
}
