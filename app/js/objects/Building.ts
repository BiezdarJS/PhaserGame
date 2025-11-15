import Phaser from "phaser";

export default class Building extends Phaser.Physics.Matter.Image {
  tileX: number;
  tileY: number;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    frame: string
  ) {
    // ✅ najpierw tworzymy ciało w świecie Matter
    super(scene.matter.world, x, y, texture, frame);

    scene.add.existing(this); // dodaje do sceny
    this.setOrigin(0.5);
    this.setScale(1);

    // ✅ kluczowa linia — budynek nie będzie się ruszał,
    // ale gracz będzie z nim kolidował

    this.setBody({
      type: "rectangle",
      width: this.width * 0.6,
      height: this.height * 0.2,
    });
    this.setStatic(true);
    this.setOrigin(0.5, 0.8);
    this.tileX = x;
    this.tileY = y;
  }
}
