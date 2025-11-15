import { IState } from "../../model.js";
import { MoveToDestinationState } from "./MoveToDestinationState.js";
import Player from "../../Player.js";

export class IdleState implements IState {
  constructor(private player: Player) {}

  enter() {
    this.player.play("idle");
    console.log("this.player.target: ", this.player.target);
  }

  update() {}

  exit() {}
}
