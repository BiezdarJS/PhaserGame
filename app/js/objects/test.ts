import Phaser from "phaser";

export default class Building extends Phaser.Physics.Matter.Sprite {
  currentBuilding: Phaser.GameObjects.Image | undefined;
  highlight!: Phaser.GameObjects.Graphics;

  constructor(gameData: any) {
    let { scene, x, y, texture, frame } = gameData;
    super(scene.matter.world, x, y, texture, frame);

    this.scene = scene;
    this.highlight = this.scene.add.graphics();
    const pointer = this.scene.input.activePointer;
    this._addBuilding(pointer);
    this.scene.input?.on("pointermove", this._handleBuildingPlacementMove);
  }

  private _addBuilding(pointer: Phaser.Input.Pointer) {
    this.currentBuilding = this.scene.add.image(
      pointer.worldX,
      pointer.worldY,
      this.texture,
      this.frame
    );
    this.currentBuilding?.setAlpha(0.6);
    this.currentBuilding?.setScale(0.5);
  }

  private _handleBuildingPlacementMove = (
    pointer: Phaser.Input.Pointer
  ): void => {
    const tile = this._getTileAtCursor(pointer);
    this._highlightTile(this.highlight, tile);
    this._moveBuilding(tile);
  };

  private _getTileAtCursor(pointer: Phaser.Input.Pointer) {
    const worldPoint = pointer.positionToCamera(
      this.scene.cameras.main
    ) as Phaser.Math.Vector2;

    const tileXY = this.scene.map?.worldToTileXY(worldPoint.x, worldPoint.y);

    const tileX = Math.floor(tileXY.x + 1);
    const tileY = Math.floor(tileXY.y + 1);

    return this.scene.groundLayer?.getTileAt(tileX, tileY, true);
  }

  private _highlightTile(
    highlight: Phaser.GameObjects.Graphics,
    tile: Phaser.Tilemaps.Tile
  ) {
    if (!tile) return;

    highlight.clear();

    highlight.lineStyle(2, 0xffffff, 0.4);

    const { pixelX, pixelY, width, height } = tile;

    highlight.beginPath();
    highlight.moveTo(pixelX, pixelY + height / 2); // lewy
    highlight.lineTo(pixelX + width / 2, pixelY); // góra
    highlight.lineTo(pixelX + width, pixelY + height / 2); // prawy
    highlight.lineTo(pixelX + width / 2, pixelY + height); // dół
    highlight.closePath();
    highlight.strokePath();
  }

  private _moveBuilding(tile: Phaser.Tilemaps.Tile) {
    const worldPointX = tile.getCenterX();
    const worldPointY = tile.getCenterY();
    if (this.currentBuilding) {
      this.currentBuilding.x = worldPointX;
      this.currentBuilding.y = worldPointY - 38;
    }
  }
}
