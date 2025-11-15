import 'phaser';
import type PhaserMatterCollisionPlugin from 'phaser-matter-collision-plugin';

declare module 'phaser' {
  namespace Phaser {
    interface Scene {
      [x: string]: any;
      matterCollision: PhaserMatterCollisionPlugin;
    }
  }
}