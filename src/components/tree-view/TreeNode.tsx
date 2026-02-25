import React, { useState, useRef } from "react";
import { TreeNodeData } from "./types";
import { ChevronRight, ChevronDown, Plus, Trash2, Pencil, Loader2, GripVertical } from "lucide-react";

interface TreeNodeProps {
  node: TreeNodeData;
  level: number;
  onAdd: (parentId: string, name: string) => void;
  onRemove: (nodeId: string) => void;
  onRename: (nodeId: string, newName: string) => void;
  onToggle: (nodeId: string) => void;
  onDragStart: (e: React.DragEvent, nodeId: string) => void;
  onDragOver: (e: React.DragEvent, nodeId: string) => void;
  onDrop: (e: React.DragEvent, nodeId: string) => void;
  expandedIds: Set<string>;
  dragOverId: string | null;
}

const TreeNodeComponent: React.FC<TreeNodeProps> = ({
  node,
  level,
  onAdd,
  onRemove,
  onRename,
  onToggle,
  onDragStart,
  onDragOver,
  onDrop,
  expandedIds,
  dragOverId,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(node.name);
  const [showAddInput, setShowAddInput] = useState(false);
  const [newNodeName, setNewNodeName] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const hasChildren = node.children && node.children.length > 0;
  const isExpanded = expandedIds.has(node.id);
  const isDragOver = dragOverId === node.id;

  const handleDoubleClick = () => {
    setIsEditing(true);
    setEditValue(node.name);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleEditSubmit = () => {
    if (editValue.trim()) {
      onRename(node.id, editValue.trim());
    }
    setIsEditing(false);
  };

  const handleAddSubmit = () => {
    if (newNodeName.trim()) {
      onAdd(node.id, newNodeName.trim());
      setNewNodeName("");
      setShowAddInput(false);
    }
  };

  const handleDelete = () => {
    if (showDeleteConfirm) {
      onRemove(node.id);
      setShowDeleteConfirm(false);
    } else {
      setShowDeleteConfirm(true);
      setTimeout(() => setShowDeleteConfirm(false), 3000);
    }
  };

  // Color based on level
  const levelColors = [
    "bg-primary",
    "bg-primary/80",
    "bg-primary/60",
    "bg-accent",
    "bg-accent/80",
  ];
  const badgeColor = levelColors[level % levelColors.length];

  return (
    <div className="animate-fade-in">
      <div
        className={`group flex items-center gap-1 py-1 rounded-md transition-colors ${
          isDragOver ? "bg-primary/10" : "hover:bg-secondary"
        }`}
        style={{ paddingLeft: `${level * 24 + 4}px` }}
        draggable
        onDragStart={(e) => onDragStart(e, node.id)}
        onDragOver={(e) => onDragOver(e, node.id)}
        onDrop={(e) => onDrop(e, node.id)}
      >
        {/* Drag handle */}
        <GripVertical className="h-3.5 w-3.5 text-muted-foreground/40 opacity-0 group-hover:opacity-100 cursor-grab shrink-0" />

        {/* Expand/Collapse */}
        <button
          onClick={() => onToggle(node.id)}
          className="shrink-0 p-0.5 rounded hover:bg-muted transition-colors"
        >
          {node.isLoading ? (
            <Loader2 className="h-4 w-4 text-muted-foreground animate-spin" />
          ) : hasChildren || !node.isLoaded ? (
            isExpanded ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )
          ) : (
            <span className="w-4 h-4 inline-block" />
          )}
        </button>

        {/* Level badge */}
        <span
          className={`${badgeColor} text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0`}
        >
          {node.name.charAt(0).toUpperCase()}
        </span>

        {/* Name */}
        {isEditing ? (
          <input
            ref={inputRef}
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleEditSubmit}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleEditSubmit();
              if (e.key === "Escape") setIsEditing(false);
            }}
            className="text-sm bg-card border border-input rounded px-2 py-0.5 outline-none focus:ring-1 focus:ring-ring min-w-0"
          />
        ) : (
          <span
            className="text-sm font-medium text-foreground cursor-default select-none truncate"
            onDoubleClick={handleDoubleClick}
          >
            {node.name}
          </span>
        )}

        {/* Actions */}
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity ml-auto mr-2">
          <button
            onClick={() => setShowAddInput(!showAddInput)}
            className="p-1 rounded hover:bg-primary/10 text-primary transition-colors"
            title="Add child"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={handleDoubleClick}
            className="p-1 rounded hover:bg-muted text-muted-foreground transition-colors"
            title="Edit"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={handleDelete}
            className={`p-1 rounded transition-colors ${
              showDeleteConfirm
                ? "bg-destructive text-destructive-foreground"
                : "hover:bg-destructive/10 text-destructive"
            }`}
            title={showDeleteConfirm ? "Click again to confirm" : "Delete"}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Add input */}
      {showAddInput && (
        <div
          className="flex items-center gap-2 py-1 animate-fade-in"
          style={{ paddingLeft: `${(level + 1) * 24 + 32}px` }}
        >
          <input
            autoFocus
            value={newNodeName}
            onChange={(e) => setNewNodeName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAddSubmit();
              if (e.key === "Escape") {
                setShowAddInput(false);
                setNewNodeName("");
              }
            }}
            placeholder="Node name..."
            className="text-sm bg-card border border-input rounded px-2 py-1 outline-none focus:ring-1 focus:ring-ring"
          />
          <button
            onClick={handleAddSubmit}
            className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded hover:bg-primary/90 transition-colors"
          >
            Add
          </button>
        </div>
      )}

      {/* Children */}
      {isExpanded && hasChildren && (
        <div className="relative">
          <div
            className="absolute top-0 bottom-0 w-px bg-tree-line"
            style={{ left: `${level * 24 + 20}px` }}
          />
          {node.children!.map((child) => (
            <TreeNodeComponent
              key={child.id}
              node={child}
              level={level + 1}
              onAdd={onAdd}
              onRemove={onRemove}
              onRename={onRename}
              onToggle={onToggle}
              onDragStart={onDragStart}
              onDragOver={onDragOver}
              onDrop={onDrop}
              expandedIds={expandedIds}
              dragOverId={dragOverId}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default TreeNodeComponent;
