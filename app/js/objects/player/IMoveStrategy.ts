import Player from "./Player.js";

export interface IMoveStrategy {
  computeMovementVector(player: Player, speed: number): Phaser.Math.Vector2;
  destroy?(): void;
}
