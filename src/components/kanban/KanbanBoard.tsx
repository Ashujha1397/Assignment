import React, { useState } from "react";
import { KanbanColumn, ColumnId } from "./types";
import { initialColumns } from "./mockData";
import KanbanColumnComponent from "./KanbanColumnComponent";

let nextCardId = 100;

const KanbanBoard: React.FC = () => {
  const [columns, setColumns] = useState<KanbanColumn[]>(initialColumns);
  const [draggedCard, setDraggedCard] = useState<{ cardId: string; fromColumn: string } | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

  const handleAddCard = (columnId: ColumnId, title: string) => {
    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId
          ? { ...col, cards: [...col.cards, { id: `card-${nextCardId++}`, title }] }
          : col
      )
    );
  };

  const handleDeleteCard = (columnId: ColumnId, cardId: string) => {
    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId
          ? { ...col, cards: col.cards.filter((c) => c.id !== cardId) }
          : col
      )
    );
  };

  const handleRenameCard = (cardId: string, newTitle: string) => {
    setColumns((prev) =>
      prev.map((col) => ({
        ...col,
        cards: col.cards.map((c) => (c.id === cardId ? { ...c, title: newTitle } : c)),
      }))
    );
  };

  const handleDragStart = (e: React.DragEvent, cardId: string, columnId: string) => {
    setDraggedCard({ cardId, fromColumn: columnId });
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetColumnId: ColumnId) => {
    e.preventDefault();
    setDragOverColumn(null);

    if (!draggedCard) return;

    const { cardId, fromColumn } = draggedCard;
    if (fromColumn === targetColumnId) {
      setDraggedCard(null);
      return;
    }

    setColumns((prev) => {
      const sourceCol = prev.find((c) => c.id === fromColumn);
      const card = sourceCol?.cards.find((c) => c.id === cardId);
      if (!card) return prev;

      return prev.map((col) => {
        if (col.id === fromColumn) {
          return { ...col, cards: col.cards.filter((c) => c.id !== cardId) };
        }
        if (col.id === targetColumnId) {
          return { ...col, cards: [...col.cards, card] };
        }
        return col;
      });
    });

    setDraggedCard(null);
  };

  return (
    <div className="bg-card rounded-lg border border-border p-4 shadow-sm">
      <h2 className="text-lg font-semibold text-foreground mb-4">Kanban Board</h2>
      <p className="text-xs text-muted-foreground mb-3">
        Drag cards between columns • Double-click to edit • Click + to add
      </p>
      <div className="flex flex-col md:flex-row gap-4 overflow-x-auto">
        {columns.map((column) => (
          <KanbanColumnComponent
            key={column.id}
            column={column}
            onAddCard={handleAddCard}
            onDeleteCard={handleDeleteCard}
            onRenameCard={handleRenameCard}
            onDragStart={handleDragStart}
            onDragOver={(e) => {
              handleDragOver(e);
              setDragOverColumn(column.id);
            }}
            onDrop={handleDrop}
            isDragOver={dragOverColumn === column.id}
          />
        ))}
      </div>
    </div>
  );
};

export default KanbanBoard;
