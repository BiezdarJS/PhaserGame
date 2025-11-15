import { DropItem } from "./DropItem.js";
import Phaser from "phaser";

interface IProperty {
  name: string;
  type: string;
  value: string;
}

export default class Resource extends Phaser.Physics.Matter.Sprite {
  health: number = 0;
  drops: any;

  constructor(data: {
    scene: any;
    resource: any;
    objectsType: string;
    resourceName: string;
  }) {
    const { scene, resource, objectsType, resourceName } = data;

    const worldX = resource.x;
    const worldY = resource.y;

    super(scene.matter.world, worldX, worldY, objectsType, resourceName);
    if (resource.properties) {
      this.drops = JSON.parse(
        resource.properties.find(
          (property: IProperty) => property.name === "drops"
        ).value
      );
    }

    this.health = 5;
    this.setBody({
      type: "rectangle",
      width: 30,
      height: 20,
    });
    this.setScale(0.8);
    this.setStatic(true);
    this.setOrigin(0.51, 0.7);
    // this.setDepth(worldY);

    scene.add.existing(this);
  }

  get isDead() {
    return this.health <= 0;
  }

  hit = () => {
    this.health--;
    console.log(`Hitting:${this.name} Health:${this.health}`);
    if (this.isDead) {
      this.drops.forEach(
        (drop: IProperty) =>
          new DropItem({ scene: this.scene, x: this.x, y: this.y, frame: drop })
      );
    }
  };
}
