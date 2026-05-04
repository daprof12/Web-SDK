export interface TrackingEvent {
    device_id: string;
    campaign_id: string;
    session_id: string;
    bytes_up: number;
    bytes_down: number;
    duration_seconds: number;
    session_start: string;
    session_end: string;
}
export declare class EventQueue {
    private readonly flushIntervalMs;
    private readonly maxBatchSize;
    private readonly onFlush;
    private queue;
    private flushIntervalId;
    constructor(flushIntervalMs: number, maxBatchSize: number, onFlush: (events: TrackingEvent[]) => Promise<void>);
    start(): void;
    stop(): void;
    addEvent(event: TrackingEvent): void;
    flush(): Promise<void>;
    get pendingCount(): number;
}
