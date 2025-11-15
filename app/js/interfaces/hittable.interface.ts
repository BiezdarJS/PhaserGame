export interface Hittable {
  hit: () => void;
  readonly dead: boolean;
}