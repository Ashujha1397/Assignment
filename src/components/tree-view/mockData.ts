import { TreeNodeData } from "./types";

export const initialTreeData: TreeNodeData[] = [
  {
    id: "1",
    name: "Root",
    children: [
      {
        id: "1-1",
        name: "Documents",
        children: [
          { id: "1-1-1", name: "Resume.pdf" },
          { id: "1-1-2", name: "Cover Letter.docx" },
        ],
      },
      {
        id: "1-2",
        name: "Photos",
        children: [],
      },
      {
        id: "1-3",
        name: "Projects",
        children: [
          {
            id: "1-3-1",
            name: "Web App",
            children: [
              { id: "1-3-1-1", name: "src" },
              { id: "1-3-1-2", name: "public" },
            ],
          },
        ],
      },
    ],
  },
];

// Simulate lazy loading children from API
export const fetchChildren = (nodeId: string): Promise<TreeNodeData[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: `${nodeId}-lazy-1`, name: "Lazy Child 1" },
        { id: `${nodeId}-lazy-2`, name: "Lazy Child 2" },
        { id: `${nodeId}-lazy-3`, name: "Lazy Child 3" },
      ]);
    }, 800);
  });
};
