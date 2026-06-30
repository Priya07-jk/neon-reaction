export type InitResponse = {
  type: "init";
  postId: string;
  count: number;
  username: string;
};

export type IncrementResponse = {
  type: "increment";
  postId: string;
  count: number;
};

export type DecrementResponse = {
  type: "decrement";
  postId: string;
  count: number;
};

export type RampConfig = { x: number; y: number; width: number; height: number; angle: number; color: number; bouncy: boolean };

export type ObstacleConfig = { x: number; y: number; width: number; height: number; color: number };

export type LevelConfig = {
  ballStartX: number;
  ballStartY: number;
  targetX: number;
  targetY: number;
  ramps: RampConfig[];
  windmills: ObstacleConfig[];
  totalSolves: number;
};

export type WinResponse = {
  success: boolean;
  totalSolves: number;
};
