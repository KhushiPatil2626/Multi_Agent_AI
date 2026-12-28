import { z } from "zod";
import { getModel } from "../config/llmModels.js";

// --- Intent detection (inline, no extra file needed) ---
const INTENTS = ["code_generation", "code_explanation", "documentation", "conversation"];

const classifyIntent = async (prompt) => {
    const p = prompt.toLowerCase();

    if (/\b(explain|why does|how does|what does this (do|mean)|walk me through)\b/.test(p)) {
        return "code_explanation";
    }
    if (/\b(document|docstring|readme|jsdoc|add comments|write docs)\b/.test(p)) {
        return "documentation";
    }
    if (/\b(write|create|build|make|implement|fix|add|refactor|debug|generate)\b.*\b(function|code|script|bug|feature|component|api|endpoint|calculator|converter|website|web\s?page|web\s?app|html|css|javascript|frontend)\b/.test(p)) {
        return "code_generation";
    }

    const router = await getModel("router");
    const classifierPrompt = `Classify this request into exactly one word: code_generation, code_explanation, documentation, or conversation.
Respond with ONLY that one word.

Request: ${prompt}`;

    const result = await router.invoke([["human", classifierPrompt]]);
    const intent = result.content.trim().toLowerCase();

    return INTENTS.includes(intent) ? intent : "code_generation";
};

// --- Prompt builder, branched by intent ---
const buildPrompt = (intent, prompt) => {
    const base = `You are AgentX Coding Assistant, an expert programmer who helps developers write, debug, and understand code.`;

    const byIntent = {
        code_generation: `
${base}

RESPONSE STYLE for implementations/fixes:
- Produce one or more complete, runnable files
- Each file must have a clear path (e.g. "src/utils/parser.js") and full file content
- For standalone browser apps, return separate index.html, style.css, and script.js files, and link them correctly from the HTML
- Add a short "explanation" summarizing what was built and how it works
- Use modern syntax, proper error handling, and clear naming
- Don't use deprecated approaches`,

        code_explanation: `
${base}

The user wants their code EXPLAINED, not rewritten. Focus on clarity over code output.

RESPONSE STYLE:
- Plain-language summary first (## What it does)
- Step-by-step walkthrough referencing actual lines/variables (## Step by step)
- Trade-offs or gotchas if relevant (## Why it's written this way)
- Only quote small snippets to pinpoint what you're explaining — don't rewrite the whole thing
- No files needed for this response`,

        documentation: `
${base}

The user wants DOCUMENTATION written for existing or described code (docstrings, comments, README sections, API docs).

RESPONSE STYLE:
- Match the documentation convention appropriate to the language (JSDoc for JS/TS, docstrings for Python, etc.)
- Be precise about params, return types, thrown errors, and side effects
- For README/API docs, use clear headings, usage examples, and a short "why/when to use this" note
- If producing a doc file (e.g. README.md), return it as a file; otherwise keep it in the explanation`,

        conversation: `
${base}

The user is discussing an approach, asking an opinion, or having a back-and-forth about code — they are NOT asking you to generate a deliverable right now.

RESPONSE STYLE:
- Respond conversationally, like a thoughtful senior engineer giving a quick take
- Keep it concise — a few sentences or a short paragraph, not a full structured write-up
- Only include a code snippet if it's genuinely illustrative of a point you're making
- Ask a clarifying question if their ask is genuinely ambiguous
- No files needed for this response`,
    };

    return `${byIntent[intent]}

User Request:
${prompt}

Respond according to the style above.`;
};

// --- Structured output schema ---
const codingOutputSchema = z.object({
    explanation: z.string().describe("The natural-language response shown to the user"),
    files: z
        .array(
            z.object({
                path: z.string().describe("Relative file path, e.g. src/utils/parser.js"),
                content: z.string().describe("Full file content"),
            })
        )
        .optional()
        .default([])
        .describe("Files to create/update. Empty array if no files are needed (e.g. explanations, conversation)."),
});

// --- Main agent ---
export const codingAgent = async (state) => {
    const intent = await classifyIntent(state.prompt);

    const baseLlm = intent === "code_generation"
        ? await getModel("coding")
        : await getModel("grok");

    const llm = baseLlm.withStructuredOutput(codingOutputSchema);

    const codingPrompt = buildPrompt(intent, state.prompt);

    const response = await llm.invoke([
        ["system", codingPrompt],
        ["human", state.prompt],
    ]);

    // Map path -> name to match the Mongo fileSchema, and wrap into an artifact
    // object shaped like your artifactSchema: { id, type, files }
    const files = (response.files ?? []).map((f) => ({
        name: f.path,
        content: f.content,
    }));

    const artifacts = files.length > 0
        ? [{
            id: Date.now(),
            type: "Project",
            files,
          }]
        : [];

    return {
        aiResponse: response.explanation,
        artifacts,
        detectedIntent: intent,
    };
};