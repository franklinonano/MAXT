// Context setup following Stake Engine patterns
import { setContext as svelteSetContext, getContext as svelteGetContext } from "svelte"
import { eventEmitter } from "./eventEmitter"

interface GameContext {
  eventEmitter: typeof eventEmitter
}

const CONTEXT_KEY = Symbol("game-context")

export function setContext() {
  const context: GameContext = {
    eventEmitter,
  }

  svelteSetContext(CONTEXT_KEY, context)
  return context
}

export function getContext(): GameContext {
  return svelteGetContext(CONTEXT_KEY)
}
