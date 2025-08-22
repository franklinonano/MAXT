// Event emitter setup following Stake Engine patterns
import { createEventEmitter } from "../utils/createEventEmitter"
import type { EmitterEventGame } from "./typesEmitterEvent"

export type EmitterEvent = EmitterEventGame
export const { eventEmitter } = createEventEmitter<EmitterEvent>()
