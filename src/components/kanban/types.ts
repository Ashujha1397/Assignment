export interface KanbanCard {
  id: string;
  title: string;
}

export type ColumnId = "todo" | "in-progress" | "done";

export interface KanbanColumn {
  id: ColumnId;
  title: string;
  cards: KanbanCard[];
}
