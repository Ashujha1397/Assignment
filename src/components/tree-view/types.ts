export interface TreeNodeData {
  id: string;
  name: string;
  children?: TreeNodeData[];
  isLoading?: boolean;
  isLoaded?: boolean;
}
