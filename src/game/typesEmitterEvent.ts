// Tower game emitter event types

export type EmitterEventTowerBlock =
  | { type: "towerBlockReveal"; position: number; isBomb: boolean; multiplier: number }
  | { type: "towerBlockExplode"; position: number }
  | { type: "towerBlockHighlight"; position: number }
  | { type: "towerBlockReset" }

export type EmitterEventTowerDisplay =
  | { type: "towerShow" }
  | { type: "towerHide" }
  | { type: "towerReset" }
  | { type: "towerUpdateMultiplier"; multiplier: number }
  | { type: "towerGameOver"; result: "win" | "loss" }

export type EmitterEventGameControls =
  | { type: "gameControlsEnable" }
  | { type: "gameControlsDisable" }
  | { type: "gameControlsUpdateBet"; amount: number }
  | { type: "gameControlsShowCashout"; amount: number }
  | { type: "gameControlsHideCashout" }

export type EmitterEventGame = EmitterEventTowerBlock | EmitterEventTowerDisplay | EmitterEventGameControls
