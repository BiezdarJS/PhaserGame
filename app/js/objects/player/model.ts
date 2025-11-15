export interface ITargetCords {
  x: number;
  y: number;
}

export interface IState {
  enter(): void;
  update(): void;
  exit(): void;
}
