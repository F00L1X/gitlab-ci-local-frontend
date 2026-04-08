import { useEffect, useState } from 'react';
import { projectApi } from '../../lib/api-client';
import type { Project } from '../../types/builder';

interface ProjectSelectorProps {
  onChange?: (project: Project) => void;
}

export function ProjectSelector({ onChange }: ProjectSelectorProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selected, setSelected] = useState<string>('');

  useEffect(() => {
    projectApi.list().then((res) => {
      setProjects(res.projects);
      if (res.projects.length > 0) {
        setSelected(res.projects[0].path);
        onChange?.(res.projects[0]);
      }
    }).catch(() => {});
  }, [onChange]);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const project = projects.find((p) => p.path === e.target.value);
    if (project) {
      setSelected(project.path);
      onChange?.(project);
    }
  };

  if (projects.length === 0) return null;

  return (
    <select
      value={selected}
      onChange={handleChange}
      className="text-sm px-2 py-1 rounded border border-[var(--gl-border-default)] bg-[var(--gl-bg-subtle)] text-[var(--gl-text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--gl-color-purple)]"
    >
      {projects.map((p) => (
        <option key={p.path} value={p.path}>
          {p.name}
        </option>
      ))}
    </select>
  );
}
