/** Tools for OpenAI-style chat completions (also OpenRouter, Groq, vLLM, Ollama and Unitary's own AI models). */
export function toOpenAI(kit) {
    return list(kit).map((t) => ({ type: "function", function: { name: t.name, description: t.description, parameters: t.parameters } }));
}
/** Tools for the OpenAI Responses API. */
export function toOpenAIResponses(kit) {
    return list(kit).map((t) => ({ type: "function", name: t.name, description: t.description, parameters: t.parameters }));
}
/** Tools for the Anthropic Messages API. */
export function toAnthropic(kit) {
    return list(kit).map((t) => ({ name: t.name, description: t.description, input_schema: t.parameters }));
}
/**
 * Tools for the Vercel AI SDK. Pass the SDK's own `tool` and `jsonSchema` so this package needs no dependency on it:
 *   import { tool, jsonSchema } from "ai";
 *   const tools = toAiSdk(kit, { tool, jsonSchema });
 */
export function toAiSdk(kit, ai) {
    return Object.fromEntries(kit.tools.map((t) => [
        t.name,
        // AI SDK 5 reads `inputSchema`, AI SDK 4 reads `parameters`; giving both keeps one helper working on either.
        ai.tool({
            description: t.description,
            inputSchema: ai.jsonSchema(t.parameters),
            parameters: ai.jsonSchema(t.parameters),
            execute: (args) => kit.call(t.name, args),
        }),
    ]));
}
/** Runs the tool calls of an OpenAI-style assistant message and returns the `tool` messages to send back. */
export async function runOpenAIToolCalls(kit, toolCalls) {
    return Promise.all((toolCalls ?? []).map(async (c) => ({ role: "tool", tool_call_id: c.id, content: JSON.stringify(await kit.call(c.function.name, c.function.arguments)) })));
}
/** Runs the `tool_use` blocks of an Anthropic response and returns the `tool_result` blocks for the next user message. */
export async function runAnthropicToolUses(kit, content) {
    return Promise.all(content
        .filter((b) => b.type === "tool_use")
        .map(async (b) => {
        const result = (await kit.call(b.name ?? "", (b.input ?? {})));
        const failed = typeof result === "object" && result !== null && "error" in result;
        return { type: "tool_result", tool_use_id: b.id ?? "", content: JSON.stringify(result), ...(failed ? { is_error: true } : {}) };
    }));
}
const list = (kit) => (Array.isArray(kit) ? kit : kit.tools);
