import { IState } from "../../model.js";
import Player from "../../Player.js";

export class ArrivedState implements IState {
  constructor(private player: Player) {}

  enter() {
    // zatrzymujemy ruch
    this.player.setVelocity(0, 0);
    this.player.clearMoveStrategy();
    this.player.play("idle");

    // sygnał do warstwy AI / task
    this.player.scene.events.emit("move:arrived");
  }

  update() {
    // Stan zakończony natychmiast – przejście do Idle albo innego
  }

  exit() {}
}
