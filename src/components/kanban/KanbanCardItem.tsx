import React, { useState, useRef } from "react";
import { KanbanCard } from "./types";
import { Trash2 } from "lucide-react";

interface KanbanCardItemProps {
  card: KanbanCard;
  columnId: string;
  onDelete: (cardId: string) => void;
  onRename: (cardId: string, newTitle: string) => void;
  onDragStart: (e: React.DragEvent, cardId: string, columnId: string) => void;
}

const KanbanCardItem: React.FC<KanbanCardItemProps> = ({
  card,
  columnId,
  onDelete,
  onRename,
  onDragStart,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(card.title);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDoubleClick = () => {
    setIsEditing(true);
    setEditValue(card.title);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleSubmit = () => {
    if (editValue.trim()) {
      onRename(card.id, editValue.trim());
    }
    setIsEditing(false);
  };

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, card.id, columnId)}
      className="group bg-card border border-border rounded-md p-3 shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow animate-fade-in"
    >
      <div className="flex items-start justify-between gap-2">
        {isEditing ? (
          <input
            ref={inputRef}
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleSubmit}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSubmit();
              if (e.key === "Escape") setIsEditing(false);
            }}
            className="text-sm bg-secondary border border-input rounded px-2 py-0.5 outline-none focus:ring-1 focus:ring-ring flex-1 min-w-0"
          />
        ) : (
          <span
            className="text-sm text-foreground cursor-default select-none"
            onDoubleClick={handleDoubleClick}
          >
            {card.title}
          </span>
        )}
        <button
          onClick={() => onDelete(card.id)}
          className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-destructive/10 text-destructive transition-all shrink-0"
          title="Delete card"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="mt-2 h-1 bg-muted rounded-full w-2/3" />
    </div>
  );
};

export default KanbanCardItem;
