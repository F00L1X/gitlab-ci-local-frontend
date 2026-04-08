import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConfigPanel } from '../components/config/ConfigPanel';

describe('ConfigPanel', () => {
  it('renders all option group headers', () => {
    render(<ConfigPanel />);
    expect(screen.getByText('Job Selection')).toBeInTheDocument();
    expect(screen.getByText('Container')).toBeInTheDocument();
    expect(screen.getByText('Network')).toBeInTheDocument();
    expect(screen.getByText('Services')).toBeInTheDocument();
    expect(screen.getByText('Performance')).toBeInTheDocument();
    expect(screen.getByText('Output')).toBeInTheDocument();
    expect(screen.getByText('Artifacts')).toBeInTheDocument();
    expect(screen.getByText('Schema')).toBeInTheDocument();
    expect(screen.getByText('Registry')).toBeInTheDocument();
  });

  it('shows Job Selection group expanded by default', () => {
    render(<ConfigPanel />);
    // "Stage" label is inside JobSelectionGroup — visible when expanded
    expect(screen.getByText('Stage')).toBeInTheDocument();
  });

  it('expands a group when clicked', async () => {
    render(<ConfigPanel />);
    // Container group is collapsed initially
    expect(screen.queryByText('Force Shell Executor')).not.toBeInTheDocument();
    await userEvent.click(screen.getByText('Container'));
    expect(screen.getByText('Force Shell Executor')).toBeInTheDocument();
  });

  it('collapses an open group when clicked again', async () => {
    render(<ConfigPanel />);
    // Job Selection is open by default
    expect(screen.getByText('Stage')).toBeInTheDocument();
    await userEvent.click(screen.getByText('Job Selection'));
    expect(screen.queryByText('Stage')).not.toBeInTheDocument();
  });

  it('shows Reset button', () => {
    render(<ConfigPanel />);
    expect(screen.getByText('Reset')).toBeInTheDocument();
  });

  it('shows CLI Options heading', () => {
    render(<ConfigPanel />);
    expect(screen.getByText('CLI Options')).toBeInTheDocument();
  });
});
