import { IState } from "../../model.js";
import Player from "../../Player.js";

export class DepositState implements IState {
  private deposited = false;

  constructor(private player: Player) {}

  enter() {
    // Zatrzymaj ruch
    this.player.setVelocity(0, 0);
    this.player.clearMoveStrategy();

    // Jeśli gracz ma log w rękach – zatrzymaj w animacji
    if (this.player.dropItem) {
      this.player.dropItem.setPosition(this.player.x + 5, this.player.y - 25);
    }

    // Odtwórz animację jeśli istnieje
    if (this.player.anims.exists("deposit")) {
      this.player.play("deposit");
    } else {
      this.player.play("idle");
    }

    // Opóźnienie – imituje, że robot "odkłada" surowiec
    this.player.scene.time.delayedCall(600, () => {
      this._depositItem();
    });
  }

  update() {
    // nic – logika jednorazowa w enter()
  }

  exit() {
    this.player.play("idle");
  }

  private _depositItem() {
    if (this.deposited) return;
    this.deposited = true;

    // Jeśli robot trzyma przedmiot → usuń go
    if (this.player.dropItem) {
      this.player.dropItem.destroy();
      this.player.dropItem = null;
    }

    // Gdybyś chciał, możesz poinformować magazyn:
    // this.player.scene.mainHub.addResource("wood", 1);

    // Powrót do Idle Task
    this.player.taskFSM.changeState(null);
  }
}
