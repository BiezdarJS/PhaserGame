import { IState } from "./model.js";
import Player from "./Player.js";

export class FiniteStateMachine {
  protected player!: Player;
  protected currentState: IState | null = null;

  constructor(player: Player) {
    this.player = player;
  }

  changeState(newState: IState | null): void {
    this.currentState?.exit?.();
    this.currentState = newState;
    this.currentState?.enter?.();
  }

  update(): void {
    this.currentState?.update?.();
  }
}
