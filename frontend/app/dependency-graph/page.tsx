/**
 * -------------------------------------------------------
 * File: dependency-graph/page.tsx
 *
 * Purpose:
 * Interactive visual representation of task relationships and bottlenecks.
 *
 * Responsibilities:
 * - Load task dependencies for a selected project
 * - Compute a Directed Acyclic Graph (DAG) layout logically separating dependencies into layers
 * - Render an SVG graph connecting dependent task nodes with directional arrows
 * - Visually highlight delayed tasks (red styling and warning icons)
 * -------------------------------------------------------
 */
'use client';

import { useEffect, useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import { projectService } from '@/services/api-projects';
import { taskService } from '@/services/api-tasks';
import { GlassCard } from '@/components/ui/glass-card';
import type { Project, Task } from '@/types';
import { Loader2 } from 'lucide-react';

const NODE_W = 180;
const NODE_H = 60;
const H_GAP = 60;
const V_GAP = 80;
const PADDING = 40;

interface Node {
  id: string;
  x: number;
  y: number;
  task: Task;
  layer: number;
}

interface Edge {
  from: string;
  to: string;
}

function computeLayout(tasks: Task[]): { nodes: Node[]; edges: Edge[] } {
  const taskMap = new Map(tasks.map((t) => [t.id, t]));
  const edges: Edge[] = [];
  for (const t of tasks) {
    if (t.dependencies) {
      for (const d of t.dependencies) {
        if (taskMap.has(d.taskId)) {
          edges.push({ from: d.taskId, to: t.id });
        }
      }
    }
  }

  const inDegree = new Map<string, number>();
  const adj = new Map<string, string[]>();
  for (const t of tasks) {
    inDegree.set(t.id, 0);
    adj.set(t.id, []);
  }
  for (const e of edges) {
    inDegree.set(e.from, (inDegree.get(e.from) || 0) + 1);
    adj.get(e.to)?.push(e.from);
  }

  const layers = new Map<string, number>();
  const queue: string[] = [];
  for (const [id, deg] of inDegree) {
    if (deg === 0) { queue.push(id); layers.set(id, 0); }
  }
  while (queue.length > 0) {
    const cur = queue.shift()!;
    const curLayer = layers.get(cur) || 0;
    for (const next of adj.get(cur) || []) {
      const nextLayer = layers.get(next) || 0;
      if (curLayer + 1 > nextLayer) layers.set(next, curLayer + 1);
      inDegree.set(next, (inDegree.get(next) || 1) - 1);
      if (inDegree.get(next) === 0) queue.push(next);
    }
  }

  for (const t of tasks) {
    if (!layers.has(t.id)) layers.set(t.id, 0);
  }

  const maxLayer = Math.max(...layers.values(), 0);
  const layerNodes: string[][] = Array.from({ length: maxLayer + 1 }, () => []);
  for (const [id, layer] of layers) {
    layerNodes[layer].push(id);
  }

  const nodes: Node[] = [];
  for (let l = 0; l < layerNodes.length; l++) {
    const ids = layerNodes[l];
    const totalW = ids.length * NODE_W + (ids.length - 1) * H_GAP;
    let startX = PADDING;
    if (totalW < 800 - PADDING * 2) startX = (800 - totalW) / 2;
    for (let i = 0; i < ids.length; i++) {
      const task = taskMap.get(ids[i])!;
      nodes.push({
        id: ids[i],
        x: startX + i * (NODE_W + H_GAP),
        y: PADDING + l * (NODE_H + V_GAP),
        task,
        layer: l,
      });
    }
  }

  return { nodes, edges };
}

export default function DependencyGraphPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingTasks, setLoadingTasks] = useState(false);

  useEffect(() => {
    projectService.list({ limit: 100 }).then((res) => {
      if (res.success && res.data) {
        setProjects(res.data.data || []);
      }
    }).finally(() => setLoadingProjects(false));
  }, []);

  useEffect(() => {
    if (!selectedProjectId) { setTasks([]); return; }
    setLoadingTasks(true);
    taskService.list(selectedProjectId).then((res) => {
      if (res.success && res.data) {
        setTasks(res.data.data || []);
      }
    }).finally(() => setLoadingTasks(false));
  }, [selectedProjectId]);

  const { nodes, edges } = useMemo(() => computeLayout(tasks), [tasks]);

  const svgW = useMemo(() => {
    if (nodes.length === 0) return 800;
    const maxX = Math.max(...nodes.map((n) => n.x + NODE_W));
    return Math.max(maxX + PADDING, 800);
  }, [nodes]);

  const svgH = useMemo(() => {
    if (nodes.length === 0) return 400;
    const maxY = Math.max(...nodes.map((n) => n.y + NODE_H));
    return Math.max(maxY + PADDING, 400);
  }, [nodes]);

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dependency Graph</h1>
          <p className="text-sm text-muted-foreground mt-1">Visualize task dependencies and delays across projects</p>
        </div>
        <select
          value={selectedProjectId}
          onChange={(e) => setSelectedProjectId(e.target.value)}
          className="rounded-md border bg-background px-3 py-2 text-sm min-w-[240px]"
        >
          <option value="">Select a project...</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      {!selectedProjectId && (
        <GlassCard className="p-12 text-center">
          <p className="text-muted-foreground">Select a project to view its dependency graph.</p>
        </GlassCard>
      )}

      {loadingTasks && (
        <GlassCard className="p-12 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </GlassCard>
      )}

      {selectedProjectId && !loadingTasks && tasks.length === 0 && (
        <GlassCard className="p-12 text-center">
          <p className="text-muted-foreground">No tasks found in this project.</p>
        </GlassCard>
      )}

      {selectedProjectId && !loadingTasks && tasks.length > 0 && (
        <GlassCard className="p-4 overflow-auto">
          <svg width={svgW} height={svgH} className="min-w-full">
            <defs>
              <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
                <polygon points="0 0, 8 3, 0 6" fill="#888" />
              </marker>
              <marker id="arrowhead-red" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
                <polygon points="0 0, 8 3, 0 6" fill="#dc2626" />
              </marker>
            </defs>

            {edges.map((e) => {
              const fromN = nodeMap.get(e.from);
              const toN = nodeMap.get(e.to);
              if (!fromN || !toN) return null;
              const fx = fromN.x + NODE_W / 2;
              const fy = fromN.y + NODE_H;
              const tx = toN.x + NODE_W / 2;
              const ty = toN.y;
              const isDelayed = fromN.task.isDelayed;
              return (
                <line
                  key={`${e.from}-${e.to}`}
                  x1={fx} y1={fy} x2={tx} y2={ty}
                  stroke={isDelayed ? '#dc2626' : '#888'}
                  strokeWidth={isDelayed ? 2 : 1.5}
                  markerEnd={isDelayed ? 'url(#arrowhead-red)' : 'url(#arrowhead)'}
                />
              );
            })}

            {nodes.map((n) => (
              <g key={n.id}>
                <rect
                  x={n.x} y={n.y} width={NODE_W} height={NODE_H} rx={8} ry={8}
                  fill={n.task.isDelayed ? '#fef2f2' : '#1e293b'}
                  stroke={n.task.isDelayed ? '#dc2626' : '#334155'}
                  strokeWidth={n.task.isDelayed ? 2 : 1}
                />
                <text
                  x={n.x + NODE_W / 2} y={n.y + 24}
                  textAnchor="middle" fill={n.task.isDelayed ? '#991b1b' : '#f8fafc'}
                  fontSize="12" fontWeight="600"
                  style={{ pointerEvents: 'none' }}
                >
                  {n.task.name.length > 22 ? n.task.name.slice(0, 20) + '...' : n.task.name}
                </text>
                <text
                  x={n.x + NODE_W / 2} y={n.y + 42}
                  textAnchor="middle" fill={n.task.isDelayed ? '#b91c1c' : '#94a3b8'}
                  fontSize="10"
                  style={{ pointerEvents: 'none' }}
                >
                  {n.task.isDelayed
                    ? `Delayed ${n.task.delayedAt ? Math.floor((Date.now() - new Date(n.task.delayedAt).getTime()) / (1000 * 60 * 60 * 24)) + 'd' : ''}`
                    : n.task.dueDate
                      ? `Due ${new Date(n.task.dueDate).toLocaleDateString()}`
                      : n.task.priority}
                </text>
                {n.task.isDelayed && (
                  <rect x={n.x + 4} y={n.y + 4} width={14} height={14} rx={3} fill="#dc2626" />
                )}
                {n.task.isDelayed && (
                  <text x={n.x + 11} y={n.y + 15} textAnchor="middle" fill="white" fontSize="10" fontWeight="700" style={{ pointerEvents: 'none' }}>!</text>
                )}
              </g>
            ))}
          </svg>
        </GlassCard>
      )}

      <Link href="/projects" className="inline-block mt-6 text-sm text-muted-foreground hover:underline">Back to Projects</Link>
    </div>
  );
}
