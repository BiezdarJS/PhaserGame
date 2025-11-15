import IsoPlugin from "phaser3-plugin-isometric";
import MainScene from "../scenes/MainScene.js";
import PhaserMatterCollisionPlugin from "phaser-matter-collision-plugin";

const config: Phaser.Types.Core.GameConfig = {
  width: 2048,
  height: 1152,
  backgroundColor: "#333333",
  type: Phaser.AUTO,
  parent: "isometric-land-game",
  scene: [MainScene],
  scale: {
    mode: Phaser.Scale.NONE,
    zoom: 1,
  },
  render: { antialias: true },
  physics: {
    default: "matter",
    matter: {
      debug: false,
      gravity: {
        x: 0,
        y: 0,
      },
    },
  },
  plugins: {
    scene: [
      {
        plugin: PhaserMatterCollisionPlugin,
        key: "matterCollision",
        mapping: "matterCollision",
      },
    ],
  },
};

new Phaser.Game(config);
