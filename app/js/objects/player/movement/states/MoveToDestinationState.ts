import { ArrivedState } from "./ArrivedState.js";
import { DestinationStrategy } from "../strategies/DestinationStrategy.js";
import { IState } from "../../model.js";
import Player from "../../Player.js";

export class MoveToDestinationState implements IState {
  constructor(
    private player: Player,
    private target: Phaser.Math.Vector2,
    private stopThreshold: number
  ) {}

  enter() {
    this.player.setMoveStrategy(
      new DestinationStrategy(this.target, this.stopThreshold)
    );
    this.player.target = this.target.clone();
  }

  update() {
    if (this.player.reachedTarget(this.target, this.stopThreshold)) {
      this.player.clearMoveStrategy();
      this.player.moveFSM.markArrived();
      this.player.scene.time.delayedCall(0, () => {
        this.player.moveFSM.changeState(new ArrivedState(this.player));
      });
    }
  }

  exit() {
    this.player.clearMoveStrategy();
  }
}
