export declare const DEFAULT_API = "https://api.unitary.cloud";
/** 1 CC is always $0.01. */
export declare const USD_PER_CC = 0.01;
type Hex = `0x${string}`;
export type Listing = {
    listingId: Hex;
    source: "provider" | "community";
    provider: string;
    gpu: string;
    vramGb: number | null;
    region: string;
    available: boolean;
    ccPerMinute: string;
    ccPerHour: string;
};
export type Template = {
    id: string;
    minVramGb: number;
    sources: string[];
    excludeGpu: string | null;
    ssh: boolean;
    models: Array<{
        id: string;
        label: string;
        minVramGb: number;
        gated: boolean;
    }> | null;
};
export type JobView = {
    jobId: string;
    status: string;
    kind: string;
    gpu: string | null;
    maxMinutes: number;
    usedMinutes: number;
    ccPerHour: string;
    autoRenew: boolean;
    lastError: string | null;
    ccBurned: string | null;
    ccRefunded: string | null;
};
/**
 * The part of the `@unitary/sdk` client the kit uses. A `Unitary` instance fits as it is, so pass yours:
 * `createUnitaryTools({ unitary })`.
 */
export interface UnitaryClient {
    readonly api: string;
    readonly address: string;
    listings(): Promise<Listing[]>;
    quote(listingId: Hex, minutes: number): Promise<{
        cost: string;
        fromBonus: string;
        fromCredits: string;
    }>;
    me(): Promise<{
        credits: string;
        bonusAvailable: string;
        bonusLocked: string;
    }>;
    jobs(): Promise<JobView[]>;
    job(jobId: string): Promise<JobView>;
    access(jobId: string): Promise<Record<string, unknown>>;
    rent(o: {
        listingId: Hex;
        minutes: number;
        kind?: "gpu" | "agent" | "ai";
        image?: string;
        template?: string;
        templateParams?: {
            model?: string;
            hfToken?: string;
        };
        env?: Record<string, string>;
        byokKeyId?: string;
        sshPublicKey?: string;
        ports?: string[];
        autoRenew?: boolean;
    }): Promise<{
        jobId: string;
        txHash: string;
    }>;
    waitUntilRunning(jobId: string, timeoutMs?: number): Promise<Record<string, unknown>>;
    stop(jobId: string): Promise<unknown>;
    topUp(jobId: string, minutes: number): Promise<unknown>;
}
/** What the kit asks before it spends: return false to refuse. */
export type SpendRequest = {
    tool: string;
    action: "rent" | "extend" | "host_agent";
    gpu: string | null;
    minutes: number;
    costCC: number;
    costUsd: number;
    args: Record<string, unknown>;
};
export type KitOptions = {
    /** A signed-in `@unitary/sdk` client. Leave it out for a read-only kit (prices and availability only). */
    unitary?: UnitaryClient;
    /** API address for the read-only tools. Default: the client's own, or https://api.unitary.cloud. */
    api?: string;
    /** The most CC this kit may lock in total (rentals and extensions together). Default 1,000 CC = $10. */
    maxSpendCC?: number;
    /** The longest single rental or extension, in minutes. Default 1,440 (one day). */
    maxMinutes?: number;
    /** Called before every spend. Use it to ask a person, or to apply your own rule. */
    approve?: (request: SpendRequest) => boolean | Promise<boolean>;
    /** Only these tools are offered, by name. Default: all the kit can run. */
    allow?: string[];
    /** SSH public key put on rented machines when the model does not give one. */
    sshPublicKey?: string;
    /** How long rent waits for the machine before returning its job id. Default 10 minutes; 0 returns at once. */
    waitMs?: number;
    fetch?: typeof fetch;
};
export type JsonSchema = {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
    additionalProperties: false;
};
export type Tool = {
    name: string;
    description: string;
    parameters: JsonSchema;
    /** True when the tool only reads. False when it can lock or move credits, or stop a machine. */
    readOnly: boolean;
    execute: (args: Record<string, unknown>) => Promise<unknown>;
};
export declare class ToolError extends Error {
}
type GpuFilter = {
    search?: string;
    minVramGb?: number;
    maxUsdPerHour?: number;
    includeBusy?: boolean;
};
/** Listings that match, cheapest first. */
export declare function filterListings(listings: Listing[], f?: GpuFilter): Listing[];
export type Kit = {
    /** The tools, ready to adapt to any model API. */
    readonly tools: Tool[];
    /** CC locked by this kit so far (rentals and extensions). Refunds for unused minutes are not subtracted. */
    readonly spentCC: number;
    /** Runs one tool by name. Never throws: a failure comes back as `{ error }` so the model can read it and react. */
    call(name: string, args?: Record<string, unknown> | string): Promise<unknown>;
};
export declare function createUnitaryTools(opts?: KitOptions): Kit;
export {};
