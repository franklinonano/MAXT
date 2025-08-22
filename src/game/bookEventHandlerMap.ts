// Book event handlers following Stake Engine patterns
import type { BookEvent, BookEventOfType } from "./typesBookEvent"
import { eventEmitter } from "./eventEmitter"

export type BookEventHandlerMap = {
  [K in BookEvent["type"]]: (bookEvent: BookEventOfType<K>) => Promise<void>
}

export const bookEventHandlerMap: BookEventHandlerMap = {
  reveal: async (bookEvent: BookEventOfType<"reveal">) => {
    // Show the block reveal animation
    await eventEmitter.broadcastAsync({
      type: "towerBlockReveal",
      position: bookEvent.position,
      isBomb: bookEvent.isBomb,
      multiplier: bookEvent.multiplier,
    })

    if (bookEvent.isBomb) {
      // Handle bomb explosion
      await eventEmitter.broadcastAsync({
        type: "towerBlockExplode",
        position: bookEvent.position,
      })

      eventEmitter.broadcast({
        type: "towerGameOver",
        result: "loss",
      })

      eventEmitter.broadcast({ type: "gameControlsHideCashout" })
    } else {
      // Update multiplier and show cashout option
      eventEmitter.broadcast({
        type: "towerUpdateMultiplier",
        multiplier: bookEvent.multiplier,
      })

      eventEmitter.broadcast({
        type: "gameControlsShowCashout",
        amount: bookEvent.multiplier,
      })
    }
  },

  cashout: async (bookEvent: BookEventOfType<"cashout">) => {
    eventEmitter.broadcast({
      type: "towerGameOver",
      result: "win",
    })

    eventEmitter.broadcast({
      type: "gameControlsHideCashout",
    })
  },

  setTotalWin: async (bookEvent: BookEventOfType<"setTotalWin">) => {
    // Update win display
    eventEmitter.broadcast({
      type: "gameControlsUpdateBet",
      amount: bookEvent.amount,
    })
  },

  finalWin: async (bookEvent: BookEventOfType<"finalWin">) => {
    // Final win animation and cleanup
    eventEmitter.broadcast({
      type: "towerGameOver",
      result: bookEvent.amount > 0 ? "win" : "loss",
    })
  },

  gameEnd: async (bookEvent: BookEventOfType<"gameEnd">) => {
    // Reset game state
    eventEmitter.broadcast({ type: "towerReset" })
    eventEmitter.broadcast({ type: "gameControlsEnable" })
  },
}
