import { useCallback, useEffect } from 'react';
import { templateApi } from '../lib/api-client';
import { useTemplateStore } from '../stores/template-store';

export function useTemplates() {
  const setCategories = useTemplateStore((s) => s.setCategories);
  const setTemplates = useTemplateStore((s) => s.setTemplates);
  const setLoading = useTemplateStore((s) => s.setLoading);
  const loading = useTemplateStore((s) => s.loading);
  const categories = useTemplateStore((s) => s.categories);
  const templates = useTemplateStore((s) => s.templates);

  const fetchTemplates = useCallback(async () => {
    setLoading(true);
    try {
      const data = await templateApi.list();
      setCategories(data.categories);
      setTemplates(data.categories.flatMap((c) => c.templates));
    } catch {
      // silently fail — store remains empty
    } finally {
      setLoading(false);
    }
  }, [setCategories, setTemplates, setLoading]);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      await templateApi.refresh();
      await fetchTemplates();
    } catch {
      setLoading(false);
    }
  }, [fetchTemplates, setLoading]);

  useEffect(() => {
    void fetchTemplates();
  }, [fetchTemplates]);

  return { loading, categories, templates, refresh };
}
