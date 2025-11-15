import { PlayerDirection } from "./player-direction.type.js";

export type PlayerInputKeys = Record<
  PlayerDirection,
  Phaser.Input.Keyboard.Key
>;
