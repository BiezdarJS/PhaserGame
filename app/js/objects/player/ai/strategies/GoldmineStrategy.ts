import { DepositState } from "../../work/states/DepositState.js";
import { ITaskStrategy } from "./ITaskStrategy.js";
import Player from "../../Player.js";

export class GoldmineStrategy implements ITaskStrategy {
  private step = 0;

  constructor(private warehousePos: Phaser.Math.Vector2) {}

  start(player: Player) {
    this.step = 0;
  }

  update(player: Player) {
    switch (this.step) {
      case 0:
        player.moveFSM.moveTo(this.warehousePos);
        break;

      case 1:
        // na razie nic
        break;
    }
  }
}
