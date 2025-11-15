import Building from "./Building.js";
import { DestinationStrategy } from "./player/movement/strategies/DestinationStrategy.js";
import MainScene from "../scenes/MainScene.js";
import Phaser from "phaser";
import Player from "./player/Player.js";

export default class BuildingPlacer {
  private _scene: Phaser.Scene;
  private _texture: string;
  private _frame: string;
  private _ghost: Phaser.GameObjects.Image;
  private _highlight: Phaser.GameObjects.Graphics;
  private _tile!: Phaser.Tilemaps.Tile;
  private _pointer!: Phaser.Input.Pointer;
  player!: Player;

  constructor(scene: Phaser.Scene, texture: string, frame: string) {
    this._scene = scene;
    this._texture = texture;
    this._frame = frame;

    this._pointer = this._scene.input.activePointer;
    this._tile = this._getTileAtCursor(this._pointer);
    this._highlight = this._scene.add.graphics();
    this._ghost = this._scene.add
      .image(this._pointer.worldX, this._pointer.worldY, texture, frame)
      .setAlpha(0.5)
      .setScale(1);

    this._scene.input.on("pointermove", this._onBuildingMove);
    this._scene.input.once("pointerdown", this._onPlaceBuilding);
  }

  private _onBuildingMove = () => {
    this._tile = this._getTileAtCursor(this._pointer);
    if (this._ghost) {
      this._ghost.x = this._tile.getCenterX();
      this._ghost.y = this._tile.getCenterY() - 95;
    }
    this._highlightTile();
  };

  private _onPlaceBuilding = (pointer: Phaser.Input.Pointer) => {
    if (!this._tile) return;

    // usuń highlight i ghost
    this._highlight.destroy();
    this._ghost.destroy();

    // stwórz prawdziwy budynek
    const building = new Building(
      this._scene,
      this._tile.getCenterX(),
      this._tile.getCenterY() - 5,
      this._texture,
      this._frame
    );

    (this._scene as MainScene).onBuildingPlaced(building);

    // Wyłącz nasłuchiwanie
    this._scene.input.off("pointermove", this._onBuildingMove);
    this._scene.input.off("pointerdown", this._onPlaceBuilding);
  };

  private _getTileAtCursor(
    pointer: Phaser.Input.Pointer
  ): Phaser.Tilemaps.Tile {
    const worldPoint = pointer.positionToCamera(
      (this._scene as MainScene).cameras.main
    ) as Phaser.Math.Vector2;

    const tileXY = (this._scene as MainScene).map?.worldToTileXY(
      worldPoint.x,
      worldPoint.y
    );

    const tileX = Math.floor(tileXY.x + 1);
    const tileY = Math.floor(tileXY.y + 1);

    return (this._scene as MainScene).groundLayer?.getTileAt(
      tileX,
      tileY,
      true
    );
  }

  private _highlightTile() {
    // wyczyść poprzedni rysunek
    this._highlight.clear();

    // ustaw styl obrysu (zielony, 2px)
    this._highlight.lineStyle(2, 0x00ff00, 1);

    // oblicz rogi kafla izometrycznego
    const { pixelX, pixelY, width, height } = this._tile;

    this._highlight.beginPath();
    this._highlight.moveTo(pixelX, pixelY + height / 2); // lewy
    this._highlight.lineTo(pixelX + width / 2, pixelY); // góra
    this._highlight.lineTo(pixelX + width, pixelY + height / 2); // prawy
    this._highlight.lineTo(pixelX + width / 2, pixelY + height); // dół
    this._highlight.closePath();
    this._highlight.strokePath();
  }
}
