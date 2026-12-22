import { toOpenAI, type OpenAIToolCall } from "./adapters.ts";
import type { Kit } from "./tools.ts";
export type Message = {
    role: "system" | "user" | "assistant" | "tool";
    content: unknown;
    tool_calls?: OpenAIToolCall[];
    tool_call_id?: string;
    [k: string]: unknown;
};
/** Any OpenAI-style chat completion call. `unitary.ai.chat` from @unitary/sdk fits, and so does a thin wrapper around another client. */
export type Chat = (request: {
    model: string;
    messages: Message[];
    tools: ReturnType<typeof toOpenAI>;
    [k: string]: unknown;
}) => Promise<{
    choices: Array<{
        message: {
            role: string;
            content: string | null;
            tool_calls?: OpenAIToolCall[] | null;
            [k: string]: unknown;
        };
    }>;
}>;
export type AgentStep = {
    tool: string;
    args: string;
    result: unknown;
};
export type AgentResult = {
    /** The model's final answer. */
    text: string;
    /** Every tool call it made, in order, with what came back. */
    steps: AgentStep[];
    /** The whole conversation, for logging or for continuing it. */
    messages: Message[];
    /** False when the loop hit maxSteps before the model finished. */
    finished: boolean;
};
export declare const DEFAULT_SYSTEM: string;
export declare function runAgent(o: {
    kit: Kit;
    chat: Chat;
    model: string;
    prompt: string;
    system?: string;
    /** Earlier messages to continue from. */
    history?: Message[];
    /** Most rounds of tool calls before giving up. Default 12. */
    maxSteps?: number;
    /** Called after each tool call, for logs or a progress display. */
    onStep?: (step: AgentStep) => void;
}): Promise<AgentResult>;
