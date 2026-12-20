import { EventEmitter } from 'node:events';

export interface RealtimeEvent {
  type: string;
  data: unknown;
  at: string;
}

const emitter = new EventEmitter();
emitter.setMaxListeners(500);

function channel(restaurantId: string): string {
  return `restaurant:${restaurantId}`;
}

/** Publish a realtime event to all authenticated admin listeners of a restaurant. */
export function publishEvent(restaurantId: string, type: string, data: unknown): void {
  const event: RealtimeEvent = { type, data, at: new Date().toISOString() };
  emitter.emit(channel(restaurantId), event);
}

export function subscribeEvents(restaurantId: string, listener: (event: RealtimeEvent) => void): () => void {
  const key = channel(restaurantId);
  emitter.on(key, listener);
  return () => emitter.off(key, listener);
}
