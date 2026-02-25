import React, { useState, useCallback } from "react";
import { TreeNodeData } from "./types";
import { initialTreeData, fetchChildren } from "./mockData";
import TreeNodeComponent from "./TreeNode";

let nextId = 100;

const TreeView: React.FC = () => {
  const [treeData, setTreeData] = useState<TreeNodeData[]>(initialTreeData);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(["1"]));
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  // Helper: deep clone and update tree
  const updateNode = useCallback(
    (nodes: TreeNodeData[], id: string, updater: (node: TreeNodeData) => TreeNodeData): TreeNodeData[] => {
      return nodes.map((node) => {
        if (node.id === id) return updater(node);
        if (node.children) {
          return { ...node, children: updateNode(node.children, id, updater) };
        }
        return node;
      });
    },
    []
  );

  const findNode = useCallback((nodes: TreeNodeData[], id: string): TreeNodeData | null => {
    for (const node of nodes) {
      if (node.id === id) return node;
      if (node.children) {
        const found = findNode(node.children, id);
        if (found) return found;
      }
    }
    return null;
  }, []);

  const removeNodeFromTree = useCallback(
    (nodes: TreeNodeData[], id: string): TreeNodeData[] => {
      return nodes
        .filter((node) => node.id !== id)
        .map((node) => ({
          ...node,
          children: node.children ? removeNodeFromTree(node.children, id) : undefined,
        }));
    },
    []
  );

  const handleToggle = useCallback(
    async (nodeId: string) => {
      const node = findNode(treeData, nodeId);
      if (!node) return;

      if (expandedIds.has(nodeId)) {
        setExpandedIds((prev) => {
          const next = new Set(prev);
          next.delete(nodeId);
          return next;
        });
        return;
      }

      // Lazy load if not loaded yet
      if (!node.isLoaded && (!node.children || node.children.length === 0)) {
        setTreeData((prev) =>
          updateNode(prev, nodeId, (n) => ({ ...n, isLoading: true }))
        );
        const children = await fetchChildren(nodeId);
        setTreeData((prev) =>
          updateNode(prev, nodeId, (n) => ({
            ...n,
            children,
            isLoading: false,
            isLoaded: true,
          }))
        );
      }

      setExpandedIds((prev) => new Set([...prev, nodeId]));
    },
    [treeData, expandedIds, findNode, updateNode]
  );

  const handleAdd = useCallback(
    (parentId: string, name: string) => {
      const newNode: TreeNodeData = {
        id: `node-${nextId++}`,
        name,
        children: [],
        isLoaded: true,
      };
      setTreeData((prev) =>
        updateNode(prev, parentId, (node) => ({
          ...node,
          children: [...(node.children || []), newNode],
        }))
      );
      setExpandedIds((prev) => new Set([...prev, parentId]));
    },
    [updateNode]
  );

  const handleRemove = useCallback(
    (nodeId: string) => {
      setTreeData((prev) => removeNodeFromTree(prev, nodeId));
    },
    [removeNodeFromTree]
  );

  const handleRename = useCallback(
    (nodeId: string, newName: string) => {
      setTreeData((prev) =>
        updateNode(prev, nodeId, (node) => ({ ...node, name: newName }))
      );
    },
    [updateNode]
  );

  const handleDragStart = (e: React.DragEvent, nodeId: string) => {
    setDraggedId(nodeId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, nodeId: string) => {
    e.preventDefault();
    if (draggedId !== nodeId) {
      setDragOverId(nodeId);
    }
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    setDragOverId(null);
    if (!draggedId || draggedId === targetId) return;

    const draggedNode = findNode(treeData, draggedId);
    if (!draggedNode) return;

    // Check if target is a descendant of dragged node (prevent circular)
    const isDescendant = (parent: TreeNodeData, childId: string): boolean => {
      if (parent.id === childId) return true;
      return parent.children?.some((c) => isDescendant(c, childId)) ?? false;
    };
    if (isDescendant(draggedNode, targetId)) return;

    setTreeData((prev) => {
      const withoutDragged = removeNodeFromTree(prev, draggedId);
      return updateNode(withoutDragged, targetId, (node) => ({
        ...node,
        children: [...(node.children || []), { ...draggedNode }],
      }));
    });
    setExpandedIds((prev) => new Set([...prev, targetId]));
    setDraggedId(null);
  };

  return (
    <div className="bg-card rounded-lg border border-border p-4 shadow-sm">
      <h2 className="text-lg font-semibold text-foreground mb-4">Tree View</h2>
      <p className="text-xs text-muted-foreground mb-3">
        Double-click to edit • Drag to reorder • Click arrows to expand (lazy loaded)
      </p>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={() => {
          setDragOverId(null);
          setDraggedId(null);
        }}
      >
        {treeData.map((node) => (
          <TreeNodeComponent
            key={node.id}
            node={node}
            level={0}
            onAdd={handleAdd}
            onRemove={handleRemove}
            onRename={handleRename}
            onToggle={handleToggle}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            expandedIds={expandedIds}
            dragOverId={dragOverId}
          />
        ))}
      </div>
    </div>
  );
};

export default TreeView;
