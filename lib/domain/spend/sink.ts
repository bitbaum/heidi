import { emitUsage, setUsageSink, type UsageEvent } from "@bitbaum/ai-kit";

/**
 * ONE MORE LISTENER ON THE MODEL CALLS, without touching any chain.
 *
 * `@bitbaum/ai-kit` reports every finished call to one sink. Each listener
 * here replaces the sink with its own, which hears the event and then hands
 * it to the sink it replaced, so every listener hears every call whatever
 * order they were installed in (the fleet's own usage log stays last).
 *
 * Once per process per `name`, however many bundles import the caller: a
 * flag on `globalThis`, for the reason `lib/db/index.ts` gives.
 */
export function listenToUsage(name: string, hear: (event: UsageEvent) => void): void {
  const flag = Symbol.for(name);
  const shared = globalThis as { [key: symbol]: boolean | undefined };
  if (shared[flag]) return;
  shared[flag] = true;
  const sink = (event: UsageEvent) => {
    hear(event);
    setUsageSink(previous);
    try {
      emitUsage(event);
    } finally {
      setUsageSink(sink);
    }
  };
  const previous = setUsageSink(sink);
}
