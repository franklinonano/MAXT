// Book playing utilities following Stake Engine patterns
import type { BookEvent } from "../game/typesBookEvent"
import { bookEventHandlerMap } from "../game/bookEventHandlerMap"

export function createPlayBookUtils() {
  const sequence = async (promises: (() => Promise<any>)[]): Promise<any[]> => {
    const results: any[] = []
    for (const promiseFactory of promises) {
      results.push(await promiseFactory())
    }
    return results
  }

  const playBookEvent = async (bookEvent: BookEvent): Promise<void> => {
    const handler = bookEventHandlerMap[bookEvent.type]
    if (handler) {
      await handler(bookEvent)
    }
  }

  const playBookEvents = async (bookEvents: BookEvent[]): Promise<void> => {
    await sequence(bookEvents.map((event) => () => playBookEvent(event)))
  }

  return {
    playBookEvent,
    playBookEvents,
    sequence,
  }
}
