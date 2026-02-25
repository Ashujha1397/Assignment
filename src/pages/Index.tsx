import { useState } from "react";
import TreeView from "@/components/tree-view/TreeView";
import KanbanBoard from "@/components/kanban/KanbanBoard";

const Index = () => {
  const [activeTab, setActiveTab] = useState<"tree" | "kanban">("tree");

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container max-w-5xl mx-auto px-4 py-4">
          <h1 className="text-xl font-bold text-foreground">
            Front-End Developer Test
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            React + TypeScript Components
          </p>
        </div>
      </header>

      {/* Tabs */}
      <div className="border-b border-border bg-card">
        <div className="container max-w-5xl mx-auto px-4 flex gap-0">
          <button
            onClick={() => setActiveTab("tree")}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "tree"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Question 1 — Tree View
          </button>
          <button
            onClick={() => setActiveTab("kanban")}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "kanban"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Question 2 — Kanban Board
          </button>
        </div>
      </div>

      {/* Content */}
      <main className="container max-w-5xl mx-auto px-4 py-6">
        {activeTab === "tree" ? <TreeView /> : <KanbanBoard />}
      </main>
    </div>
  );
};

export default Index;
