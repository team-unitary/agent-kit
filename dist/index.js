/**
 * @unitary/agent-kit: give an AI agent GPUs.
 *
 *   const kit = createUnitaryTools({ unitary, maxSpendCC: 500 });      // unitary: a signed-in @unitary/sdk client
 *   const tools = toOpenAI(kit);                                       // or toAnthropic(kit), toAiSdk(kit, { tool, jsonSchema })
 *   const toolMessages = await runOpenAIToolCalls(kit, message.tool_calls);
 *
 * Or let the built-in loop drive it:
 *   const result = await runAgent({ kit, chat: (r) => unitary.ai.chat(r), model, prompt: "Rent the cheapest 24GB GPU for 30 minutes" });
 */
export { createUnitaryTools, filterListings, ToolError, DEFAULT_API, USD_PER_CC } from "./tools.js";
export { toOpenAI, toOpenAIResponses, toAnthropic, toAiSdk, runOpenAIToolCalls, runAnthropicToolUses } from "./adapters.js";
export { runAgent, DEFAULT_SYSTEM } from "./agent.js";
