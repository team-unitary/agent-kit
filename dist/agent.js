// A small agent loop: the model thinks, calls Unitary tools, reads the results, and repeats until it answers.
import { runOpenAIToolCalls, toOpenAI } from "./adapters.js";
export const DEFAULT_SYSTEM = "You manage GPU compute on Unitary for the user. Prices are in Compute Credits (CC); 1 CC is $0.01 and billing is per minute. " +
    "Check prices before renting, rent only what the task needs, report the job id and how to reach the machine, " +
    "and stop every job you start as soon as it is no longer needed. If a tool returns an error, read it and adjust; do not repeat the same failing call.";
export async function runAgent(o) {
    const messages = [...(o.history ?? [{ role: "system", content: o.system ?? DEFAULT_SYSTEM }]), { role: "user", content: o.prompt }];
    const tools = toOpenAI(o.kit);
    const steps = [];
    const maxSteps = o.maxSteps ?? 12;
    for (let round = 0; round <= maxSteps; round++) {
        const res = await o.chat({ model: o.model, messages, tools });
        const m = res.choices[0]?.message;
        if (!m)
            throw new Error("the model returned no message");
        const calls = m.tool_calls ?? [];
        messages.push({ role: "assistant", content: m.content, ...(calls.length ? { tool_calls: calls } : {}) });
        if (!calls.length)
            return { text: m.content ?? "", steps, messages, finished: true };
        if (round === maxSteps)
            break;
        const results = await runOpenAIToolCalls(o.kit, calls);
        results.forEach((r, i) => {
            const step = { tool: calls[i].function.name, args: calls[i].function.arguments, result: JSON.parse(r.content) };
            steps.push(step);
            o.onStep?.(step);
        });
        messages.push(...results);
    }
    // Out of rounds with calls still pending: answer them so the conversation stays valid if it is continued.
    const last = messages[messages.length - 1];
    for (const c of last.tool_calls ?? [])
        messages.push({ role: "tool", tool_call_id: c.id, content: JSON.stringify({ error: "step limit reached; this call was not run" }) });
    return { text: "", steps, messages, finished: false };
}
