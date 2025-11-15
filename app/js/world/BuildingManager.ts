import Building from "../objects/Building.js";
import { GoldmineStrategy } from "../objects/player/ai/strategies/GoldmineStrategy.js";
import MainScene from "../scenes/MainScene.js";
import Player from "../objects/player/Player.js";
import { WoodcutterStrategy } from "../objects/player/ai/strategies/WoodcutterStrategy.js";

export class BuildingManager {
  private scene: MainScene;
  private workers: Player[] = [];

  // pozycje magazynów / hubów itp.
  private warehousePos!: Phaser.Math.Vector2;

  constructor(scene: MainScene) {
    this.scene = scene;

    // Jeżeli scena ma już ustawiony mainHub, inicjalizujemy od razu
    if (scene.mainHub) {
      this.warehousePos = new Phaser.Math.Vector2(
        scene.mainHub.x,
        scene.mainHub.y
      );
    }
  }

  /** Wywoływane gdy MainScene stworzy hub */
  setWarehousePosition(x: number, y: number) {
    this.warehousePos = new Phaser.Math.Vector2(x, y);
  }

  /** ↑ Główna metoda wywoływana gdy budynek zostanie postawiony */
  onBuildingPlaced(building: Building) {
    const worker = this._createWorkerForBuilding(building);

    if (worker) {
      this.workers.push(worker);
    }
  }

  /** Tworzy workerów zależnie od budynku */
  private _createWorkerForBuilding(building: Building): Player | null {
    const { tileX, tileY } = building;

    const worker = new Player({
      scene: this.scene,
      x: tileX,
      y: tileY + 95,
    });

    const job = this._getJobStrategyFor(building);

    if (job) {
      console.log("job: ", job);
      worker.assignJob(job);
    }

    return worker;
  }

  /** Wybiera odpowiedni job w zależności od budynku */
  private _getJobStrategyFor(building: Building) {
    const frameName = building.frame.name;

    switch (frameName) {
      case "woodcutters":
        return new WoodcutterStrategy(this.warehousePos);

      case "goldmine":
        return new GoldmineStrategy(this.warehousePos);

      default:
        console.warn("⚠ Brak joba dla budynku:", frameName);
        return null;
    }
  }

  /** Dla debugowania / statystyk */
  getWorkers() {
    return this.workers;
  }

  /** Gdybyś kiedyś chciał zwalniać workerów */
  removeWorker(worker: Player) {
    this.workers = this.workers.filter((w) => w !== worker);
  }
}
