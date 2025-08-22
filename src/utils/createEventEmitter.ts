// Event emitter utility following Stake Engine architecture
type EventHandler<T> = (event: T) => void | Promise<void>
type EventHandlerMap<T> = { [K in T["type"]]?: EventHandler<Extract<T, { type: K }>> }

export function createEventEmitter<T extends { type: string }>() {
  const subscribers = new Map<string, Set<EventHandler<any>>>()

  const eventEmitter = {
    broadcast: (event: T) => {
      const handlers = subscribers.get(event.type)
      if (handlers) {
        handlers.forEach((handler) => handler(event))
      }
    },

    broadcastAsync: async (event: T): Promise<void> => {
      const handlers = subscribers.get(event.type)
      if (handlers) {
        await Promise.all(Array.from(handlers).map((handler) => handler(event)))
      }
    },

    subscribeOnMount: (handlerMap: EventHandlerMap<T>) => {
      const unsubscribers: (() => void)[] = []

      Object.entries(handlerMap).forEach(([type, handler]) => {
        if (!subscribers.has(type)) {
          subscribers.set(type, new Set())
        }
        subscribers.get(type)!.add(handler)

        unsubscribers.push(() => {
          subscribers.get(type)?.delete(handler)
        })
      })

      return () => unsubscribers.forEach((unsub) => unsub())
    },
  }

  return { eventEmitter }
}
