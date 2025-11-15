import { FiniteStateMachine } from "../../FiniteStateMachine.js";
import { MoveToDestinationState } from "./MoveToDestinationState.js";
import Player from "../../Player.js";

export class MoveStateMachine extends FiniteStateMachine {
  private arrived = false;

  constructor(player: Player) {
    super(player);
  }

  moveTo(target: Phaser.Math.Vector2, stopThreshold = 40) {
    this.arrived = false;
    this.changeState(
      new MoveToDestinationState(this.player, target, stopThreshold)
    );
  }

  isArrived() {
    return this.arrived;
  }

  markArrived() {
    this.arrived = true;
  }
}
