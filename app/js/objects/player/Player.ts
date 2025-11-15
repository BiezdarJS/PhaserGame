import { IMoveStrategy } from "./IMoveStrategy.js";
import { ITaskStrategy } from "./ai/strategies/ITaskStrategy.js";
import { MoveStateMachine } from "./movement/states/MoveStateMachine.js";
import Phaser from "phaser";
import { PlayerDirection } from "../../types/player-direction.type.js";
import { PlayerDirectionEnum } from "../../enums/player-direction.enum.js";
import type { PlayerInputKeys } from "../../types/player-input-keys.type.js";
import Resource from "../Resource.js";
import { TaskStateMachine } from "./work/TaskStateMachine.js";

export default class Player extends Phaser.Physics.Matter.Sprite {
  moveFSM!: MoveStateMachine;
  taskFSM!: TaskStateMachine;
  taskStrategy!: ITaskStrategy;
  spriteWeapon!: Phaser.GameObjects.Sprite;
  dropItem!: Phaser.GameObjects.Sprite | null;
  touching: Resource[];
  inputKeys: PlayerInputKeys | null;
  weaponRotation: number;
  playerDirection: any;
  destinationCords: any;
  moveStrategy: IMoveStrategy | null = null;
  target!: Phaser.Math.Vector2;
  isGameObjectDead = false;

  constructor(data: any) {
    let { scene, x, y, texture, frame } = data;

    super(scene.matter.world, x, y, texture, frame);
    this.weaponRotation = 0;
    this.inputKeys = null;
    this.touching = [];
    this.scene.add.existing(this);
    this.setDepth(this.y);
    // nasłuchiwanie na zmianę targetu

    this.setScale(0.1);
    this.destinationCords = { x: 50, y: 400 };

    this.inputKeys = this.scene.input.keyboard?.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    });

    // Weapon
    this.spriteWeapon = new Phaser.GameObjects.Sprite(
      this.scene,
      50,
      350,
      "items",
      162
    );

    this.spriteWeapon.setScale(0.8);
    this.spriteWeapon.setRotation(-45);
    this.spriteWeapon.setOrigin(0.5, 0.5);
    this.scene.add.existing(this.spriteWeapon);

    const MatterNS = (Phaser.Physics.Matter as any).Matter;
    const { Body, Bodies } = MatterNS;

    let playerCollider = Bodies.circle(this.x, this.y, 12, {
      isSensor: false,
      label: "playerCollider",
    });
    let playerSensor = Bodies.circle(this.x, this.y, 24, {
      isSensor: true,
      label: "playerSensor",
    });
    const compoundBody = Body.create({
      parts: [playerCollider, playerSensor],
      frictionAir: 0.35,
    });
    this.setExistingBody(compoundBody);
    this.setFixedRotation();
    this.createMiningCollisions(playerSensor);
    this.moveFSM = new MoveStateMachine(this);
    this.taskFSM = new TaskStateMachine(this);
  }

  clearMoveStrategy() {
    console.log("clearMoveStrategy fired");

    this.moveStrategy?.destroy?.();
    this.moveStrategy = null;
  }

  get velocity() {
    return this.body?.velocity;
  }

  static preload(scene: Phaser.Scene) {
    scene.load.spritesheet("items", "assets/img/items.png", {
      frameWidth: 32,
      frameHeight: 32,
    });
    scene.load.atlas(
      "protagonist",
      "assets/img/protagonist.png",
      "assets/img/protagonist_atlas.json"
    );
    scene.load.animation(
      "protagonist_animation",
      "assets/img/protagonist_anim.json"
    );
  }

  reachedTarget(target: Phaser.Math.Vector2, threshold: number = 10): boolean {
    const current = new Phaser.Math.Vector2(this.x, this.y);
    return current.distance(target) <= threshold;
  }

  assignJob(strategy: ITaskStrategy) {
    this.taskStrategy = strategy;
    this.taskStrategy.start(this);
  }

  update() {
    this.moveFSM.update();
    this.taskFSM.update();
    this.taskStrategy?.update(this);

    if (!this.moveStrategy) {
      this.setVelocity(0, 0);
      return;
    }

    this.spriteWeapon.setPosition(this.x + 5, this.y - 25);
    if (this.dropItem) {
      this.dropItem.setPosition(this.x + 5, this.y - 25);
    }

    const speed = 2;

    // wektor ruchu z aktywnej strategii (keys / move-to)
    const velocity = this.moveStrategy?.computeMovementVector(this, speed);
    if (velocity) {
      this.setVelocity(velocity.x, velocity.y);

      // --- ANIMACJE ---
      // Jeśli strategia klawiszy -> playerDirection ustawiasz w tej strategii.
      // Jeśli strategia "move-to" -> kierunek wyznaczymy z velocity.
      let animDirection = this.playerDirection;

      if (
        velocity.length() > 0 &&
        (!animDirection || animDirection === "idle")
      ) {
        animDirection = this._directionFromVector(velocity);
      }

      switch (animDirection) {
        case PlayerDirectionEnum.UpLeft:
          this.anims.play("walk_diagonal_up", true);
          this.setFlipX(false);
          break;
        case PlayerDirectionEnum.UpRight:
          this.anims.play("walk_diagonal_up", true);
          this.setFlipX(true);
          break;
        case PlayerDirectionEnum.DownLeft:
          this.anims.play("walk_diagonal_down", true);
          this.setFlipX(false);
          break;
        case PlayerDirectionEnum.DownRight:
          this.anims.play("walk_diagonal_down", true);
          this.setFlipX(true);
          break;
        case PlayerDirectionEnum.Up:
          this.anims.play("walk_straight_up", true);
          this.setFlipX(false);
          break;
        case PlayerDirectionEnum.Down:
          this.anims.play("walk_straight_down", true);
          this.setFlipX(false);
          break;
        case PlayerDirectionEnum.Left:
          this.anims.play("walk_side", true);
          this.setFlipX(true);
          break;
        case PlayerDirectionEnum.Right:
          this.anims.play("walk_side", true);
          this.setFlipX(false);
          break;
        default:
          this.anims.play("idle", true);
      }
    }
  }

  setMoveStrategy(moveStrategy: IMoveStrategy) {
    this.moveStrategy = moveStrategy;
  }

  updateWeaponSwing() {
    (this.weaponRotation += 5) > 100 &&
      (this.whackStuff(), (this.weaponRotation = 0));

    this.flipX
      ? this.spriteWeapon.setAngle(-this.weaponRotation - 90)
      : this.spriteWeapon.setAngle(this.weaponRotation);
  }

  createMiningCollisions(playerSensor: any) {
    if (!this.scene.matterCollision) {
      console.warn("matterCollision plugin is not available on scene");
      return;
    }

    this.scene.matterCollision.addOnCollideStart({
      objectA: [playerSensor],
      callback: (other: {
        bodyB: { isSensor: any };
        gameObjectB: Phaser.GameObjects.GameObject;
      }) => {
        if (other.bodyB.isSensor) return;
        const gameObject = other.gameObjectB;
        if (gameObject instanceof Resource) {
          this.touching.push(gameObject);
          console.log("Kolizja z:", gameObject.name);
        }
      },
      context: this.scene,
    });

    this.scene.matterCollision.addOnCollideEnd({
      objectA: [playerSensor],
      callback: (other: { gameObjectB: Phaser.GameObjects.GameObject }) => {
        this.touching = this.touching.filter(
          (gameObject) => gameObject != other.gameObjectB
        );
      },
      context: this.scene,
    });
  }

  whackStuff() {
    this.touching.forEach((gameObject) => {
      gameObject.hit();
      if (gameObject.isDead) {
        this.isGameObjectDead = true;
        gameObject.destroy();
        console.log("scen: ", this.scene);
        this.dropItem = this.scene.dropItem;
      }
    });
  }

  getDirection(inputKeys: PlayerInputKeys): PlayerDirection {
    if (inputKeys.up.isDown && inputKeys.left.isDown) return "upLeft";
    if (inputKeys.up.isDown && inputKeys.right.isDown) return "upRight";
    if (inputKeys.down.isDown && inputKeys.left.isDown) return "downLeft";
    if (inputKeys.down.isDown && inputKeys.right.isDown) return "downRight";
    if (inputKeys.up.isDown) return "up";
    if (inputKeys.down.isDown) return "down";
    if (inputKeys.left.isDown) return "left";
    if (inputKeys.right.isDown) return "right";
    return "idle";
  }

  /**
   * Wyznacza PlayerDirectionEnum na podstawie wektora ruchu.
   * deadZone zabezpiecza przed "drżeniem" przy małych prędkościach.
   */
  private _directionFromVector(
    v: Phaser.Math.Vector2,
    deadZone = 0.15
  ): PlayerDirection {
    if (!v || v.length() < deadZone) return "idle";

    const n = v.clone().normalize();
    const nx = n.x;
    const ny = n.y;

    const ax = Math.abs(nx);
    const ay = Math.abs(ny);

    // Diagonale, gdy obie składowe są istotne
    if (ax > deadZone && ay > deadZone) {
      if (nx < 0 && ny < 0) return "upLeft";
      if (nx > 0 && ny < 0) return "upRight";
      if (nx < 0 && ny > 0) return "downLeft";
      if (nx > 0 && ny > 0) return "downRight";
    }

    // Główne osie, gdy jedna składowa dominuje
    if (ay >= ax) {
      return ny < 0 ? "up" : "down";
    } else {
      return nx < 0 ? "left" : "right";
    }
  }
}
