import 'phaser';

declare module 'phaser' {
  namespace Scenes {
    interface Scene {
      iso: any; // najprościej, później można to doprecyzować
    }
  }
}