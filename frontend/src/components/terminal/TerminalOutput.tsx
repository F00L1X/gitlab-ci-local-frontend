import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
import { useTheme } from '../../hooks/use-theme';
import { TERMINAL_THEME_DARK, TERMINAL_THEME_LIGHT } from '../../lib/gitlab-theme';

export interface TerminalOutputRef {
  write: (data: string) => void;
  clear: () => void;
  scrollToBottom: () => void;
  getContent: () => string;
}

interface TerminalOutputProps {
  className?: string;
}

export const TerminalOutput = forwardRef<TerminalOutputRef, TerminalOutputProps>(
  function TerminalOutput({ className = '' }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const termRef = useRef<Terminal | null>(null);
    const fitRef = useRef<FitAddon | null>(null);
    const linesRef = useRef<string[]>([]);
    const { effectiveTheme } = useTheme();

    // Initialize terminal once
    useEffect(() => {
      if (!containerRef.current) return;

      const term = new Terminal({
        cursorBlink: false,
        cursorStyle: 'underline',
        fontSize: 13,
        fontFamily:
          "'JetBrains Mono', 'Cascadia Code', 'Fira Code', Consolas, 'Courier New', monospace",
        scrollback: 10000,
        theme: effectiveTheme === 'dark' ? TERMINAL_THEME_DARK : TERMINAL_THEME_LIGHT,
        convertEol: true,
        allowTransparency: false,
        disableStdin: true,
        rightClickSelectsWord: true,
      });

      const fitAddon = new FitAddon();
      term.loadAddon(fitAddon);
      term.open(containerRef.current);

      // Fit after DOM is ready
      requestAnimationFrame(() => {
        fitAddon.fit();
      });

      termRef.current = term;
      fitRef.current = fitAddon;

      // Handle Ctrl+C for copy
      term.attachCustomKeyEventHandler((ev) => {
        if (ev.type === 'keydown' && ev.ctrlKey && ev.key === 'c') {
          const sel = term.getSelection();
          if (sel) {
            navigator.clipboard.writeText(sel);
            return false; // prevent default
          }
        }
        return true;
      });

      const observer = new ResizeObserver(() => {
        requestAnimationFrame(() => {
          fitAddon.fit();
        });
      });
      observer.observe(containerRef.current);

      return () => {
        observer.disconnect();
        term.dispose();
        termRef.current = null;
        fitRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Update theme without re-initializing
    useEffect(() => {
      if (!termRef.current) return;
      termRef.current.options.theme =
        effectiveTheme === 'dark' ? TERMINAL_THEME_DARK : TERMINAL_THEME_LIGHT;
    }, [effectiveTheme]);

    useImperativeHandle(ref, () => ({
      write(data: string) {
        linesRef.current.push(data);
        termRef.current?.write(data);
      },
      clear() {
        linesRef.current = [];
        termRef.current?.clear();
        termRef.current?.reset();
      },
      scrollToBottom() {
        termRef.current?.scrollToBottom();
      },
      getContent() {
        return linesRef.current.join('');
      },
    }));

    return (
      <div
        ref={containerRef}
        className={`overflow-hidden ${className}`}
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          resize: 'none',
          backgroundColor:
            effectiveTheme === 'dark'
              ? TERMINAL_THEME_DARK.background
              : TERMINAL_THEME_LIGHT.background,
        }}
      />
    );
  },
);
