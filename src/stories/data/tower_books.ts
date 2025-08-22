// Mock book data for storybook testing
import type { BookEvent } from "../../game/typesBookEvent"

export const towerBooks = [
  {
    id: 1,
    payoutMultiplier: 2.4,
    events: [
      {
        index: 0,
        type: "reveal",
        position: 0,
        isBomb: false,
        multiplier: 1.2,
        gameState: "continue",
      },
      {
        index: 1,
        type: "reveal",
        position: 4,
        isBomb: false,
        multiplier: 1.5,
        gameState: "continue",
      },
      {
        index: 2,
        type: "cashout",
        finalMultiplier: 2.4,
        winAmount: 24,
      },
      {
        index: 3,
        type: "setTotalWin",
        amount: 24,
      },
      {
        index: 4,
        type: "finalWin",
        amount: 24,
      },
      {
        index: 5,
        type: "gameEnd",
        result: "win",
        finalAmount: 24,
      },
    ] as BookEvent[],
  },
  {
    id: 2,
    payoutMultiplier: 0,
    events: [
      {
        index: 0,
        type: "reveal",
        position: 2,
        isBomb: true,
        multiplier: 0,
        gameState: "exploded",
      },
      {
        index: 1,
        type: "setTotalWin",
        amount: 0,
      },
      {
        index: 2,
        type: "finalWin",
        amount: 0,
      },
      {
        index: 3,
        type: "gameEnd",
        result: "loss",
        finalAmount: 0,
      },
    ] as BookEvent[],
  },
]
