import { IMoveStrategy } from "../../IMoveStrategy.js";
import Player from "../../Player.js";
import { PlayerDirectionEnum } from "../../../../enums/player-direction.enum.js";

export class KeystrokeStrategy implements IMoveStrategy {
  computeMovementVector(player: Player, speed: number): Phaser.Math.Vector2 {
    const velocity = new Phaser.Math.Vector2(0, 0);
    const direction = player.getDirection(player.inputKeys!);

    switch (direction) {
      case PlayerDirectionEnum.UpLeft:
        velocity.set(-1, -1);
        break;
      case PlayerDirectionEnum.UpRight:
        velocity.set(1, -1);
        break;
      case PlayerDirectionEnum.DownLeft:
        velocity.set(-1, 1);
        break;
      case PlayerDirectionEnum.DownRight:
        velocity.set(1, 1);
        break;
      case PlayerDirectionEnum.Up:
        velocity.set(0, -1);
        break;
      case PlayerDirectionEnum.Down:
        velocity.set(0, 1);
        break;
      case PlayerDirectionEnum.Left:
        velocity.set(-1, 0);
        break;
      case PlayerDirectionEnum.Right:
        velocity.set(1, 0);
        break;
      default:
        velocity.set(0, 0);
    }

    if (velocity.length() > 0) velocity.normalize().scale(speed);
    return velocity;
  }
}
