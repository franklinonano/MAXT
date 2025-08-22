// Tower game book event types following Stake Engine patterns

export type BookEventReveal = {
  index: number
  type: "reveal"
  position: number
  isBomb: boolean
  multiplier: number
  gameState: "continue" | "exploded" | "cashout"
}

export type BookEventCashout = {
  index: number
  type: "cashout"
  finalMultiplier: number
  winAmount: number
}

export type BookEventSetTotalWin = {
  index: number
  type: "setTotalWin"
  amount: number
}

export type BookEventFinalWin = {
  index: number
  type: "finalWin"
  amount: number
}

export type BookEventGameEnd = {
  index: number
  type: "gameEnd"
  result: "win" | "loss"
  finalAmount: number
}

export type BookEvent = BookEventReveal | BookEventCashout | BookEventSetTotalWin | BookEventFinalWin | BookEventGameEnd

export type BookEventOfType<T extends BookEvent["type"]> = Extract<BookEvent, { type: T }>
