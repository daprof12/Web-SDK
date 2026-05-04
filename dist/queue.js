"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventQueue = void 0;
class EventQueue {
    constructor(flushIntervalMs, maxBatchSize, onFlush) {
        this.flushIntervalMs = flushIntervalMs;
        this.maxBatchSize = maxBatchSize;
        this.onFlush = onFlush;
        this.queue = [];
        this.flushIntervalId = null;
    }
    start() {
        if (this.flushIntervalId)
            return;
        this.flushIntervalId = setInterval(() => {
            this.flush();
        }, this.flushIntervalMs);
    }
    stop() {
        if (this.flushIntervalId) {
            clearInterval(this.flushIntervalId);
            this.flushIntervalId = null;
        }
        // Final flush on stop
        this.flush();
    }
    addEvent(event) {
        this.queue.push(event);
        if (this.queue.length >= this.maxBatchSize) {
            this.flush();
        }
    }
    async flush() {
        if (this.queue.length === 0)
            return;
        // Take up to maxBatchSize events from the front of the queue
        const batch = this.queue.splice(0, this.maxBatchSize);
        try {
            await this.onFlush(batch);
        }
        catch (err) {
            // If flush fails, push the events back to the front of the queue
            this.queue.unshift(...batch);
            console.error('[NetRewardTracker] Failed to flush events:', err);
        }
    }
    get pendingCount() {
        return this.queue.length;
    }
}
exports.EventQueue = EventQueue;
