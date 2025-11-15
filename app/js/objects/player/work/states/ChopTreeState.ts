import { IState } from "../../model.js";
import Player from "../../Player.js";
import Resource from "../../../Resource.js";

export class ChopTreeState implements IState {
  private timer = 0;
  private readonly chopInterval = 400; // ms między uderzeniami

  constructor(
    private player: Player,
    private resource: Resource | null
  ) {}

  enter(): void {
    if (!this.resource || this.resource.isDead) {
      // nie ma czego ciąć
      this.player.taskFSM.clear();
      return;
    }

    // animacja siekania
    this.player.play("chop");
  }

  update() {
    const delta = this.player.scene.game.loop.delta;
    this.timer += delta;

    // obrót broni w rytm cięcia
    this.player.updateWeaponSwing();

    if (this.timer >= this.chopInterval) {
      this.timer = 0;

      // realne uderzenie
      this.player.whackStuff();

      // jeśli drzewo padło:
      if (this.resource?.isDead) {
        this.player.taskFSM.clear();
      }
    }
  }

  exit(): void {
    this.player.play("idle");
  }
}
