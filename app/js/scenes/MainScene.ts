import Building from "../objects/Building.js";
import { BuildingManager } from "../world/BuildingManager.js";
import BuildingPlacer from "../objects/BuildingPlacer.js";
import { DestinationStrategy } from "../objects/player/movement/strategies/DestinationStrategy.js";
import { IBuildingTileCoords } from "../interfaces/building-tile-cords.interface.js";
import { KeystrokeStrategy } from "../objects/player/movement/strategies/KeystrokeStrategy.js";
import { PathPlacer } from "../objects/PathPlacer.js";
import Phaser from "phaser";
import Player from "../objects/player/Player.js";
import Resource from "../objects/Resource.js";
import { WoodcutterStrategy } from "../objects/player/ai/strategies/WoodcutterStrategy.js";
import { build } from "vite";

export default class MainScene extends Phaser.Scene {
  map!: Phaser.Tilemaps.Tilemap;
  player!: Player;
  groundLayer!: Phaser.Tilemaps.TilemapLayer;
  currentBuilding!: Phaser.GameObjects.Image;
  highlight!: Phaser.GameObjects.Graphics;
  trees: Resource[] = [];
  mainHub!: Phaser.Physics.Matter.Sprite;
  buildingManager!: BuildingManager;
  constructor() {
    super("MainScene");
  }

  preload() {
    Player.preload(this);
    this.load.image("tiles", "assets/img/tiles.png");
    this.load.tilemapTiledJSON("map", "assets/img/map.json");
    // buildings atlas
    this.load.atlas(
      "buildings",
      "assets/img/buildings.png",
      "assets/img/buildings_atlas.json"
    );
    // tree atlas
    this.load.atlas(
      "nature",
      "assets/img/tree.png",
      "assets/img/tree_atlas.json"
    );
  }

  create() {
    const map = this.make.tilemap({ key: "map" });
    this.map = map;
    const tileset = map.addTilesetImage("tiles", "tiles", 76, 38)!;
    this.buildingManager = new BuildingManager(this);

    if (tileset) {
      this.groundLayer = map.createLayer("Tileset", tileset, 0, 0);

      this._centerGroundLayer();
      // this._drawIsoGrid(this.map);

      this.input.keyboard.on("keydown-B", () => {
        this._initBuildMenu();
      });
      // this.input.keyboard.on("keydown-A", () => {
      //   new PathPlacer(this);
      // });
    } else {
      console.warn("Tileset nie został znaleziony");
    }

    this.map.getObjectLayer("nature").objects.forEach((resource: any) => {
      const res = new Resource({
        scene: this,
        resource,
        objectsType: "nature",
        resourceName: resource.name,
      });
      this.trees.push(res);
    });

    this.map.getObjectLayer("buildings").objects.forEach((resource: any) => {
      const res = new Resource({
        scene: this,
        resource,
        objectsType: "buildings",
        resourceName: resource.name,
      });
      this.mainHub = res;
      this.buildingManager.setWarehousePosition(res.x, res.y);
    });

    // tu tworzysz gracza
    // this.player = new Player({
    //   scene: this,
    //   x: 50,
    //   y: 150,
    // });
    // this.player.moveStrategy = new KeystrokeStrategy();
  }

  update() {
    this.buildingManager.getWorkers().forEach((worker) => worker.update());
  }

  onBuildingPlaced(building: Building) {
    console.log("frame:", building.frame.name);
    this.buildingManager.onBuildingPlaced(building);
  }

  private _initBuildMenu() {
    const menu = document.getElementById("buildMenu");
    this._toggleBuildMenu();
    const buildingImgs = document.querySelectorAll(".building__img");
    // co chcesz aby się wydarzyło w momencie kliknięcia?
    // zamknij okno
    Array.from(buildingImgs).forEach((item) => {
      item.addEventListener("click", this._initBuildingPlacer);
    });
  }

  private _initBuildingPlacer = (event: Event) => {
    this._toggleBuildMenu();

    new BuildingPlacer(this, "buildings", `${this._setBuildingId(event)}`);
  };

  private _setBuildingId(event: Event): string {
    const element = event.target as HTMLElement;
    return element.dataset.id as string;
  }

  private _toggleBuildMenu() {
    const menu = document.getElementById("buildMenu");
    if (!menu) {
      return;
    }
    menu.style.display =
      menu.style.display === "none" || menu?.style.display === ""
        ? "block"
        : "none";
  }

  private _centerGroundLayer() {
    const cam = this.cameras.main;
    cam.roundPixels = true;
    const { x, height } = this.groundLayer?.getBounds();
    cam.centerOn(x / 2, height / 2);
  }

  private _drawIsoGrid(map: Phaser.Tilemaps.Tilemap) {
    const g = this.add.graphics();
    g.lineStyle(1, 0x00ff00, 0.5);

    for (let y = 0; y < map.height; y++) {
      for (let x = 0; x < map.width; x++) {
        // przeliczamy indeks kafla na współrzędne w świecie
        const worldPoint = map.tileToWorldXY(x, y);

        // narysuj romb dla kafla
        this._drawIsoTile(
          g,
          worldPoint.x,
          worldPoint.y,
          map.tileWidth,
          map.tileHeight
        );
      }
    }
  }

  private _drawIsoTile(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    w: number,
    h: number
  ) {
    g.beginPath();
    g.moveTo(x, y + h / 2); // lewy punkt
    g.lineTo(x + w / 2, y); // górny punkt
    g.lineTo(x + w, y + h / 2); // prawy punkt
    g.lineTo(x + w / 2, y + h); // dolny punkt
    g.closePath();
    g.strokePath();
  }
}
