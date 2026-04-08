import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VariableEditor } from '../components/config/VariableEditor';
import type { Variable } from '../types/variables';

describe('VariableEditor', () => {
  it('shows empty state when no variables', () => {
    render(<VariableEditor variables={[]} onChange={vi.fn()} />);
    expect(screen.getByText('No variables defined')).toBeInTheDocument();
  });

  it('renders variable rows', () => {
    const vars: Variable[] = [
      { id: '1', key: 'MY_VAR', value: 'hello', type: 'variable', masked: false, protected: false },
    ];
    render(<VariableEditor variables={vars} onChange={vi.fn()} />);
    expect(screen.getByDisplayValue('MY_VAR')).toBeInTheDocument();
    expect(screen.getByDisplayValue('hello')).toBeInTheDocument();
  });

  it('calls onChange with new variable when Add is clicked', async () => {
    const onChange = vi.fn();
    render(<VariableEditor variables={[]} onChange={onChange} />);
    await userEvent.click(screen.getByText('Add variable'));
    expect(onChange).toHaveBeenCalledOnce();
    const [newVars] = onChange.mock.calls[0] as [Variable[]];
    expect(newVars).toHaveLength(1);
    expect(newVars[0].key).toBe('');
  });

  it('calls onChange when variable key is updated', async () => {
    const onChange = vi.fn();
    const vars: Variable[] = [
      { id: '1', key: '', value: '', type: 'variable', masked: false, protected: false },
    ];
    render(<VariableEditor variables={vars} onChange={onChange} />);
    const keyInputs = screen.getAllByPlaceholderText('KEY');
    await userEvent.type(keyInputs[0], 'NEW_KEY');
    expect(onChange).toHaveBeenCalled();
  });

  it('calls onChange when delete button is clicked', async () => {
    const onChange = vi.fn();
    const vars: Variable[] = [
      { id: '1', key: 'TO_DELETE', value: 'val', type: 'variable', masked: false, protected: false },
    ];
    render(<VariableEditor variables={vars} onChange={onChange} />);
    await userEvent.click(screen.getByTitle('Delete variable'));
    expect(onChange).toHaveBeenCalledWith([]);
  });

  it('masks value input when masked is true', () => {
    const vars: Variable[] = [
      { id: '1', key: 'SECRET', value: 'topsecret', type: 'variable', masked: true, protected: false },
    ];
    render(<VariableEditor variables={vars} onChange={vi.fn()} />);
    const valueInput = screen.getByDisplayValue('topsecret');
    expect(valueInput).toHaveAttribute('type', 'password');
  });

  it('toggles masked state', async () => {
    const onChange = vi.fn();
    const vars: Variable[] = [
      { id: '1', key: 'VAR', value: 'val', type: 'variable', masked: false, protected: false },
    ];
    render(<VariableEditor variables={vars} onChange={onChange} />);
    await userEvent.click(screen.getByTitle('Mask value'));
    expect(onChange).toHaveBeenCalled();
    const [updated] = onChange.mock.calls[0] as [Variable[]];
    expect(updated[0].masked).toBe(true);
  });

  it('renders multiple variables', () => {
    const vars: Variable[] = [
      { id: '1', key: 'VAR_A', value: 'a', type: 'variable', masked: false, protected: false },
      { id: '2', key: 'VAR_B', value: 'b', type: 'variable', masked: false, protected: false },
    ];
    render(<VariableEditor variables={vars} onChange={vi.fn()} />);
    expect(screen.getByDisplayValue('VAR_A')).toBeInTheDocument();
    expect(screen.getByDisplayValue('VAR_B')).toBeInTheDocument();
  });
});
