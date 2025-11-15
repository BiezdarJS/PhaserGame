export class DropItem extends Phaser.Physics.Matter.Sprite {
  constructor(data: any) {
    let { scene, x, y, frame } = data;
    super(scene.matter.world, x, y, "items", frame);
    // console.log("scene: ", scene);
    scene.dropItem = this;
    scene.add.existing(this);
  }
}
