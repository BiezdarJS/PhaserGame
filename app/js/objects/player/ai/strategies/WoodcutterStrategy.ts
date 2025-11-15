import { ChopTreeState } from "../../work/states/ChopTreeState.js";
import { DepositState } from "../../work/states/DepositState.js";
import { ITaskStrategy } from "./ITaskStrategy.js";
import Player from "../../Player.js";
import Resource from "../../../Resource.js";

export class WoodcutterStrategy implements ITaskStrategy {
  private step = 0;
  private currentTree: Resource | null = null;

  constructor(private warehousePos: Phaser.Math.Vector2) {
    console.log("warehousePos: ", this.warehousePos);
  }

  start(player: Player) {
    this.step = 0;
  }

  update(player: Player) {
    switch (this.step) {
      case 0:
        this.currentTree = this._findNearestTree(player);
        if (!this.currentTree) return;
        player.moveFSM.moveTo(
          new Phaser.Math.Vector2(this.currentTree?.x, this.currentTree?.y),
          30
        );
        this.step++;
        break;

      case 1:
        if (player.moveFSM.isArrived()) {
          player.scene.time.delayedCall(1000, () => {
            player.taskFSM.changeState(
              new ChopTreeState(player, this.currentTree)
            );
          });

          this.step++;
        }
        break;

      case 2: // **czekamy aż drzewo padnie + chwilowy IDLE**
        if (this.currentTree?.isDead) {
          // przejście do IDLE w TaskFSM
          player.taskFSM.changeState(null);
          player.play("idle");

          // krótkie opóźnienie (żeby animacja miała czas się wykonać)
          player.scene.time.delayedCall(1000, () => {
            this.step = 3;
          });
        }
        break;

      case 3:
        if (this.currentTree!.isDead) {
          player.moveFSM.moveTo(this.warehousePos);
          this.step++;
        }
        break;

      case 4:
        if (player.moveFSM.isArrived()) {
          player.taskFSM.changeState(new DepositState(player));
          // this.step = 0;
        }
        break;
    }
  }

  private _findNearestTree(player: Player): Resource | null {
    const trees = player.scene.trees; // lista drzew w scenie

    if (!trees || trees.length === 0) return null;

    let nearest = null;
    let shortestDist = Infinity;

    for (const tree of trees) {
      if (tree.dead) continue;

      const dist = Phaser.Math.Distance.Between(
        player.x,
        player.y,
        tree.x,
        tree.y
      );

      if (dist < shortestDist) {
        shortestDist = dist;
        nearest = tree;
      }
    }

    return nearest;
  }
}
