import Player from "../../Player.js";

export interface ITaskStrategy {
  start(player: Player): void;
  update(player: Player): void;
}
