import MainScene from "../scenes/MainScene.js";

export class PathPlacer {
  private _scene: Phaser.Scene;
  private _pointer!: Phaser.Input.Pointer;
  private _currentRoad!: Phaser.Math.Vector2[] | null;
  private _roadGraphics!: Phaser.GameObjects.Graphics | null;
  private _tile!: Phaser.Tilemaps.Tile;

  constructor(scene: Phaser.Scene) {
    this._scene = scene;

    this._pointer = this._scene.input.activePointer;

    this._scene.input.once("pointerdown", this._onPointerDown);
    this._scene.input.on("pointermove", this._onStartDrawing);
    this._scene.input.once("pointerup", this._onPointerUp);
  }

  private _onPointerDown = () => {
    console.log("_onPointerDown fired: ", this._pointer);
    this._currentRoad = [
      new Phaser.Math.Vector2(this._pointer.worldX, this._pointer.worldY),
    ];
    this._roadGraphics = this._scene.add.graphics({
      lineStyle: { width: 4, color: 0xff0000 },
    });
    this._roadGraphics?.moveTo(this._pointer.worldX, this._pointer.worldY);
  };

  private _onStartDrawing = () => {
    this._tile = this._getTileAtCursor(this._pointer);
    console.log("this._tile: ", this._tile);
    const snapPoint = this._getNearestGridPoint(this._pointer);
    if (this._currentRoad) {
      this._currentRoad.push(
        new Phaser.Math.Vector2(
          this._tile.getCenterX(),
          this._tile.getCenterY()
        )
      );
      this._roadGraphics?.lineTo(snapPoint.x, snapPoint.y);
      this._roadGraphics?.strokePath();
    }
  };

  private _onPointerUp = () => {
    console.log("Droga:", this._currentRoad);
    this._roadGraphics?.closePath(); // zamknij ścieżkę
    this._roadGraphics = null;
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

  private _getNearestGridPoint(pointer: Phaser.Input.Pointer): {
    x: number;
    y: number;
  } {
    const worldPoint = pointer.positionToCamera(
      (this._scene as MainScene).cameras.main
    ) as Phaser.Math.Vector2;

    const tileXY = (this._scene as MainScene).map?.worldToTileXY(
      worldPoint.x,
      worldPoint.y
    );

    const tileX = Math.floor(tileXY.x + 1);
    const tileY = Math.floor(tileXY.y + 1);

    const tile = (this._scene as MainScene).groundLayer?.getTileAt(
      tileX,
      tileY,
      true
    );

    if (!tile) {
      return { x: worldPoint.x, y: worldPoint.y }; // fallback
    }

    const corners = [
      { x: tile.pixelX, y: tile.pixelY + tile.height / 2 }, // lewy
      { x: tile.pixelX + tile.width / 2, y: tile.pixelY }, // góra
      { x: tile.pixelX + tile.width, y: tile.pixelY + tile.height / 2 }, // prawy
      { x: tile.pixelX + tile.width / 2, y: tile.pixelY + tile.height }, // dół
    ];

    return corners.reduce((prev, curr) => {
      const prevDist = Phaser.Math.Distance.Between(
        worldPoint.x,
        worldPoint.y,
        prev.x,
        prev.y
      );
      const currDist = Phaser.Math.Distance.Between(
        worldPoint.x,
        worldPoint.y,
        curr.x,
        curr.y
      );
      return currDist < prevDist ? curr : prev;
    });
  }
}
