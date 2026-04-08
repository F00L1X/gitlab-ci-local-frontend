export type VariableType = 'variable' | 'file';

export interface Variable {
  id: string;
  key: string;
  value: string;
  type: VariableType;
  masked: boolean;
  protected: boolean;
}
