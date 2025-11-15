import { FiniteStateMachine } from "../FiniteStateMachine.js";
import Player from "../Player.js";

export class TaskStateMachine extends FiniteStateMachine {
  constructor(player: Player) {
    super(player);
  }

  // helper — czasem przydatny
  clear(): void {
    this.changeState(null);
  }

  // helper — czy gracz aktualnie wykonuje dany stan
  isInState(stateClass: Function): boolean {
    return this.currentState instanceof stateClass;
  }
}
