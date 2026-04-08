import { useCallback, useEffect, useRef } from 'react';
import { useValidationStore } from '../stores/validation-store';
import { validationApi } from '../lib/api-client';

export function useValidation(content: string) {
  const setResults = useValidationStore((s) => s.setResults);
  const clearResults = useValidationStore((s) => s.clearResults);
  const setValidating = useValidationStore((s) => s.setValidating);
  const isValidating = useValidationStore((s) => s.isValidating);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const validate = useCallback(async (yamlContent: string) => {
    if (!yamlContent.trim()) {
      clearResults();
      return;
    }
    setValidating(true);
    try {
      const result = await validationApi.validate(yamlContent);
      setResults(result);
    } catch {
      clearResults();
    } finally {
      setValidating(false);
    }
  }, [setResults, clearResults, setValidating]);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      void validate(content);
    }, 500);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [content, validate]);

  return { isValidating, validate: () => validate(content) };
}
