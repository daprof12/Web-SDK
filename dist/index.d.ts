export interface TrackerConfig {
    apiKey: string;
    apiSecret: string;
    endpoint?: string;
    flushIntervalMs?: number;
    maxBatchSize?: number;
}
export declare class NetRewardTracker {
    private config;
    private queue;
    private currentSession;
    private simInterval;
    constructor(config: TrackerConfig);
    /**
     * Starts a new tracking session for a user device on a specific campaign.
     */
    startSession(deviceId: string, campaignId: string): void;
    /**
     * Reports network usage bytes for the active session.
     */
    reportUsage(bytesUp: number, bytesDown: number): void;
    /**
     * Ends the current tracking session and queues the final data report.
     */
    endSession(): void;
    /**
     * Shuts down the tracker, flushing any remaining events in the queue.
     */
    destroy(): void;
    /**
     * Internal method that securely signs the payload and sends it to the Edge Function.
     */
    private flushToServer;
    /**
     * Enables auto-simulation of data traffic for testing purposes.
     * Reports data every `tickIntervalMs`.
     */
    startSimulation(gbPerHour?: number, tickIntervalMs?: number): void;
    stopSimulation(): void;
}
