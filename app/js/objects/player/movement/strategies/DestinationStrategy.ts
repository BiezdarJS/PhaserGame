import { IMoveStrategy } from "../../IMoveStrategy.js";
import Player from "../../Player.js";

export class DestinationStrategy implements IMoveStrategy {
  private target: Phaser.Math.Vector2;

  constructor(
    target: Phaser.Math.Vector2,
    private stopThreshold = 40
  ) {
    this.target = target;
  }
  computeMovementVector(player: Player, speed: number): Phaser.Math.Vector2 {
    const current = new Phaser.Math.Vector2(player.x, player.y);
    const direction = this.target.clone().subtract(current);

    console.log("current: ", current);
    console.log("direction: ", direction);

    if (direction.length() > this.stopThreshold) {
      console.log("wciaaaaz staaaaaaaaaaareeeeeeeee");
      return direction.normalize().scale(speed);
    } else {
      return new Phaser.Math.Vector2(0, 0);
    }
  }
}
