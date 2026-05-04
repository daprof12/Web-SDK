"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NetRewardTracker = void 0;
const crypto_1 = require("./crypto");
const queue_1 = require("./queue");
class NetRewardTracker {
    constructor(config) {
        this.currentSession = null;
        this.simInterval = null;
        this.config = {
            apiKey: config.apiKey,
            apiSecret: config.apiSecret,
            endpoint: config.endpoint || 'https://api.netreward.online/v1/tracking/batch', // Will be overridden in usage
            flushIntervalMs: config.flushIntervalMs || 60000, // 60s
            maxBatchSize: config.maxBatchSize || 50,
        };
        this.queue = new queue_1.EventQueue(this.config.flushIntervalMs, this.config.maxBatchSize, this.flushToServer.bind(this));
        this.queue.start();
    }
    /**
     * Starts a new tracking session for a user device on a specific campaign.
     */
    startSession(deviceId, campaignId) {
        if (this.currentSession) {
            this.endSession();
        }
        this.currentSession = {
            deviceId,
            campaignId,
            sessionId: crypto.randomUUID(),
            startTime: Date.now(),
            bytesUp: 0,
            bytesDown: 0,
        };
        console.log(`[NetRewardTracker] Started session ${this.currentSession.sessionId} for device ${deviceId}`);
    }
    /**
     * Reports network usage bytes for the active session.
     */
    reportUsage(bytesUp, bytesDown) {
        if (!this.currentSession) {
            console.warn('[NetRewardTracker] Cannot report usage: No active session.');
            return;
        }
        this.currentSession.bytesUp += bytesUp;
        this.currentSession.bytesDown += bytesDown;
    }
    /**
     * Ends the current tracking session and queues the final data report.
     */
    endSession() {
        if (!this.currentSession)
            return;
        const endTime = Date.now();
        const durationSeconds = Math.max(1, Math.floor((endTime - this.currentSession.startTime) / 1000));
        const event = {
            device_id: this.currentSession.deviceId,
            campaign_id: this.currentSession.campaignId,
            session_id: this.currentSession.sessionId,
            bytes_up: this.currentSession.bytesUp,
            bytes_down: this.currentSession.bytesDown,
            duration_seconds: durationSeconds,
            session_start: new Date(this.currentSession.startTime).toISOString(),
            session_end: new Date(endTime).toISOString(),
        };
        this.queue.addEvent(event);
        this.currentSession = null;
    }
    /**
     * Shuts down the tracker, flushing any remaining events in the queue.
     */
    destroy() {
        this.endSession();
        this.stopSimulation();
        this.queue.stop();
    }
    /**
     * Internal method that securely signs the payload and sends it to the Edge Function.
     */
    async flushToServer(events) {
        const payload = JSON.stringify({ events });
        const signature = await (0, crypto_1.generateHmacSignature)(payload, this.config.apiSecret);
        const response = await fetch(this.config.endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-sp-api-key': this.config.apiKey,
                'x-hmac-sig': signature,
            },
            body: payload,
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Server returned ${response.status}: ${errorText}`);
        }
    }
    // ==========================================
    // Development / Simulation Utilities
    // ==========================================
    /**
     * Enables auto-simulation of data traffic for testing purposes.
     * Reports data every `tickIntervalMs`.
     */
    startSimulation(gbPerHour = 1.0, tickIntervalMs = 5000) {
        if (this.simInterval)
            return;
        // Calculate bytes per tick
        const bytesPerHour = gbPerHour * 1000000000;
        const ticksPerHour = (60 * 60 * 1000) / tickIntervalMs;
        const bytesPerTick = Math.floor(bytesPerHour / ticksPerHour);
        this.simInterval = setInterval(() => {
            if (this.currentSession) {
                // Randomly split between up/down
                const upPct = Math.random() * 0.4 + 0.1; // 10-50% up
                const downPct = 1.0 - upPct;
                this.reportUsage(Math.floor(bytesPerTick * upPct), Math.floor(bytesPerTick * downPct));
            }
        }, tickIntervalMs);
        console.log(`[NetRewardTracker] Simulation started: ${gbPerHour} GB/hr`);
    }
    stopSimulation() {
        if (this.simInterval) {
            clearInterval(this.simInterval);
            this.simInterval = null;
        }
    }
}
exports.NetRewardTracker = NetRewardTracker;
