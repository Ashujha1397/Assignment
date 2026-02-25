import React, { useState } from "react";
import { KanbanColumn, ColumnId } from "./types";
import KanbanCardItem from "./KanbanCardItem";
import { Plus } from "lucide-react";

interface KanbanColumnProps {
  column: KanbanColumn;
  onAddCard: (columnId: ColumnId, title: string) => void;
  onDeleteCard: (columnId: ColumnId, cardId: string) => void;
  onRenameCard: (cardId: string, newTitle: string) => void;
  onDragStart: (e: React.DragEvent, cardId: string, columnId: string) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, columnId: ColumnId) => void;
  isDragOver: boolean;
}

const columnStyles: Record<ColumnId, { bg: string; accent: string }> = {
  todo: { bg: "bg-kanban-todo", accent: "bg-kanban-todo-accent" },
  "in-progress": { bg: "bg-kanban-progress", accent: "bg-kanban-progress-accent" },
  done: { bg: "bg-kanban-done", accent: "bg-kanban-done-accent" },
};

const KanbanColumnComponent: React.FC<KanbanColumnProps> = ({
  column,
  onAddCard,
  onDeleteCard,
  onRenameCard,
  onDragStart,
  onDragOver,
  onDrop,
  isDragOver,
}) => {
  const [showInput, setShowInput] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  const styles = columnStyles[column.id];

  const handleSubmit = () => {
    if (newTitle.trim()) {
      onAddCard(column.id, newTitle.trim());
      setNewTitle("");
      setShowInput(false);
    }
  };

  return (
    <div
      className={`rounded-lg p-3 min-w-[280px] flex-1 transition-colors ${styles.bg} ${
        isDragOver ? "ring-2 ring-primary/30" : ""
      }`}
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, column.id)}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-foreground">{column.title}</h3>
          <span
            className={`${styles.accent} text-primary-foreground text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center`}
          >
            {column.cards.length}
          </span>
        </div>
        <button
          onClick={() => setShowInput(!showInput)}
          className={`${styles.accent} text-primary-foreground p-1 rounded-md hover:opacity-80 transition-opacity`}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Add input */}
      {showInput && (
        <div className="mb-3 animate-fade-in">
          <input
            autoFocus
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSubmit();
              if (e.key === "Escape") {
                setShowInput(false);
                setNewTitle("");
              }
            }}
            placeholder="Card title..."
            className="w-full text-sm bg-card border border-input rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-ring"
          />
          <button
            onClick={handleSubmit}
            className="mt-1 text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-md hover:bg-primary/90 transition-colors"
          >
            Add Card
          </button>
        </div>
      )}

      {/* Cards */}
      <div className="flex flex-col gap-2">
        {column.cards.map((card) => (
          <KanbanCardItem
            key={card.id}
            card={card}
            columnId={column.id}
            onDelete={(cardId) => onDeleteCard(column.id, cardId)}
            onRename={onRenameCard}
            onDragStart={onDragStart}
          />
        ))}
      </div>
    </div>
  );
};

export default KanbanColumnComponent;
