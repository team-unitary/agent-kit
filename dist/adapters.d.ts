import type { Kit, Tool } from "./tools.ts";
/** Tools for OpenAI-style chat completions (also OpenRouter, Groq, vLLM, Ollama and Unitary's own AI models). */
export declare function toOpenAI(kit: Kit | Tool[]): {
    type: "function";
    function: {
        name: string;
        description: string;
        parameters: import("./tools.ts").JsonSchema;
    };
}[];
/** Tools for the OpenAI Responses API. */
export declare function toOpenAIResponses(kit: Kit | Tool[]): {
    type: "function";
    name: string;
    description: string;
    parameters: import("./tools.ts").JsonSchema;
}[];
/** Tools for the Anthropic Messages API. */
export declare function toAnthropic(kit: Kit | Tool[]): {
    name: string;
    description: string;
    input_schema: import("./tools.ts").JsonSchema;
}[];
/**
 * Tools for the Vercel AI SDK. Pass the SDK's own `tool` and `jsonSchema` so this package needs no dependency on it:
 *   import { tool, jsonSchema } from "ai";
 *   const tools = toAiSdk(kit, { tool, jsonSchema });
 */
export declare function toAiSdk<T>(kit: Kit, ai: {
    tool: (def: never) => T;
    jsonSchema: (schema: never) => unknown;
}): Record<string, T>;
export type OpenAIToolCall = {
    id: string;
    type?: string;
    function: {
        name: string;
        arguments: string;
    };
};
export type AnthropicBlock = {
    type: string;
    id?: string;
    name?: string;
    input?: unknown;
};
/** Runs the tool calls of an OpenAI-style assistant message and returns the `tool` messages to send back. */
export declare function runOpenAIToolCalls(kit: Kit, toolCalls: OpenAIToolCall[] | undefined | null): Promise<{
    role: "tool";
    tool_call_id: string;
    content: string;
}[]>;
/** Runs the `tool_use` blocks of an Anthropic response and returns the `tool_result` blocks for the next user message. */
export declare function runAnthropicToolUses(kit: Kit, content: AnthropicBlock[]): Promise<{
    is_error?: boolean | undefined;
    type: "tool_result";
    tool_use_id: string;
    content: string;
}[]>;
