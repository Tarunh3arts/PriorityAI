"use client";

import { useMemo } from "react";
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  MarkerType,
  type Node,
  type Edge,
  Position,
} from "reactflow";
import "reactflow/dist/style.css";
import { capitalize, getPriorityColor } from "@/lib/utils";
import type { WorkItem } from "@/types";

interface FlowGraphProps {
  tasks: WorkItem[];
}

export default function FlowGraph({ tasks }: FlowGraphProps) {
  // Generate nodes and edges from tasks
  const { nodes, edges } = useMemo(() => {
    const nodesList: Node[] = [];
    const edgesList: Edge[] = [];

    // Filter tasks that have scoring or are open
    const activeTasks = tasks.filter(
      (t) => t.status !== "done" && t.status !== "dismissed"
    ).slice(0, 12); // Limit to a clean layout amount

    // Simple auto-layout math: multiple levels (rows/columns)
    activeTasks.forEach((task, index) => {
      const col = index % 3;
      const row = Math.floor(index / 3);

      const color = getPriorityColor(task.priority_label);

      nodesList.push({
        id: task.id,
        type: "default",
        data: {
          label: (
            <div className="text-left space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
                  style={{
                    color: `var(--color-source-${task.source})`,
                    backgroundColor: `var(--color-source-${task.source})15`,
                  }}
                >
                  {task.source}
                </span>
                <span
                  className="text-[8px] font-bold uppercase"
                  style={{ color }}
                >
                  {task.priority_label}
                </span>
              </div>
              <p className="text-[10px] font-semibold text-[var(--color-text-primary)] line-clamp-2 max-w-[150px]">
                {task.title}
              </p>
              <div className="flex items-center justify-between text-[8px] text-[var(--color-text-muted)]">
                <span>{capitalize(task.status)}</span>
                {task.ai_score?.final_score && (
                  <span>Score: {Math.round(task.ai_score.final_score * 100)}</span>
                )}
              </div>
            </div>
          ),
        },
        position: { x: col * 260 + 50, y: row * 160 + 50 },
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
        style: {
          background: "var(--color-bg-secondary)",
          color: "var(--color-text-primary)",
          border: `1px solid ${task.status === "blocked" ? "var(--color-accent-red)" : "var(--color-border-default)"}`,
          borderRadius: "12px",
          width: 220,
          padding: "10px",
          boxShadow: "var(--shadow-md)",
        },
      });

      // Create dependency paths connecting elements sequentially to model blockages & parent-child
      if (index > 0 && index < activeTasks.length) {
        const prevTask = activeTasks[index - 1];
        const isBlocked = task.status === "blocked";
        
        edgesList.push({
          id: `e-${prevTask.id}-${task.id}`,
          source: prevTask.id,
          target: task.id,
          animated: isBlocked || task.priority_label === "critical",
          style: {
            stroke: isBlocked
              ? "var(--color-accent-red)"
              : task.priority_label === "critical"
              ? "var(--color-accent-purple)"
              : "var(--color-border-hover)",
            strokeWidth: isBlocked ? 2 : 1.5,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: isBlocked ? "var(--color-accent-red)" : "var(--color-border-hover)",
          },
        });
      }
    });

    return { nodes: nodesList, edges: edgesList };
  }, [tasks]);

  return (
    <div className="h-[550px] rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] overflow-hidden relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        className="bg-[var(--color-bg-primary)]"
      >
        <Controls className="fill-white [&>button]:bg-zinc-800 [&>button]:border-zinc-700 [&>button]:text-white [&>button:hover]:bg-zinc-700" />
        <MiniMap
          style={{ background: "var(--color-bg-tertiary)" }}
          nodeColor={(node) => {
            return "var(--color-bg-surface)";
          }}
          maskColor="rgba(10, 10, 11, 0.6)"
        />
        <Background color="#27272a" gap={20} size={1} />
      </ReactFlow>
    </div>
  );
}
