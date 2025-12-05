export enum TreeState {
  FORMED = 'FORMED', // The tree is structured
  CHAOS = 'CHAOS',   // The tree is exploded/scattered
}

export interface HandGestureData {
  state: TreeState;
  handX: number; // -1 to 1
  handY: number; // -1 to 1
}

export interface DecorationProps {
  count: number;
  treeState: TreeState;
  colors: string[];
}

export type PointData = {
  chaosPos: [number, number, number];
  targetPos: [number, number, number];
  color: string;
  scale: number;
};
