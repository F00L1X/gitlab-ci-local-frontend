import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Toggle } from '../components/shared/Toggle';
import { Badge } from '../components/shared/Badge';
import { TextInput } from '../components/shared/TextInput';
import { ArrayInput } from '../components/shared/ArrayInput';

describe('Toggle', () => {
  it('renders with label', () => {
    render(<Toggle label="Enable feature" checked={false} onChange={vi.fn()} />);
    expect(screen.getByText('Enable feature')).toBeInTheDocument();
  });

  it('calls onChange when clicked', async () => {
    const onChange = vi.fn();
    render(<Toggle checked={false} onChange={onChange} />);
    await userEvent.click(screen.getByRole('switch'));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('reflects checked state via aria-checked', () => {
    render(<Toggle checked={true} onChange={vi.fn()} />);
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
  });

  it('is disabled when disabled prop is set', () => {
    render(<Toggle checked={false} onChange={vi.fn()} disabled />);
    expect(screen.getByRole('switch')).toBeDisabled();
  });
});

describe('Badge', () => {
  it('renders label text', () => {
    render(<Badge variant="success" label="Passed" />);
    expect(screen.getByText('Passed')).toBeInTheDocument();
  });

  it('renders children', () => {
    render(<Badge variant="failed">Failed</Badge>);
    expect(screen.getByText('Failed')).toBeInTheDocument();
  });

  it('shows spinner for running variant', () => {
    const { container } = render(<Badge variant="running" label="Running" />);
    // Spinner has animate-spin class
    expect(container.querySelector('.animate-spin')).toBeInTheDocument();
  });
});

describe('TextInput', () => {
  it('renders with label', () => {
    render(<TextInput label="My Label" value="" onChange={vi.fn()} />);
    expect(screen.getByText('My Label')).toBeInTheDocument();
  });

  it('calls onChange with new value', async () => {
    const onChange = vi.fn();
    render(<TextInput value="" onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox'), 'hello');
    expect(onChange).toHaveBeenCalled();
  });

  it('shows error state', () => {
    render(<TextInput value="" onChange={vi.fn()} error="Required field" />);
    expect(screen.getByText('Required field')).toBeInTheDocument();
  });
});

describe('ArrayInput', () => {
  it('renders existing values', () => {
    render(<ArrayInput values={['foo', 'bar']} onChange={vi.fn()} />);
    expect(screen.getByDisplayValue('foo')).toBeInTheDocument();
    expect(screen.getByDisplayValue('bar')).toBeInTheDocument();
  });

  it('adds a new entry when Add is clicked', async () => {
    const onChange = vi.fn();
    render(<ArrayInput values={['existing']} onChange={onChange} />);
    await userEvent.click(screen.getByText('Add'));
    expect(onChange).toHaveBeenCalledWith(['existing', '']);
  });

  it('removes an entry when X is clicked', async () => {
    const onChange = vi.fn();
    render(<ArrayInput values={['to-remove']} onChange={onChange} />);
    await userEvent.click(screen.getByLabelText('Remove'));
    expect(onChange).toHaveBeenCalledWith([]);
  });
});
