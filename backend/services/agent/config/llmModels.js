import { ChatGroq } from "@langchain/groq";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOpenRouter } from "@langchain/openrouter";

let groq;
let gemini;
let grok;
const deepseekModels = new Map();

const getGroq = () => {
    if (!groq) {
        groq = new ChatGroq({ model: "openai/gpt-oss-120b" });
    }
    return groq;
};

const getGemini = () => {
    if (!gemini) {
        gemini = new ChatGoogleGenerativeAI({
            model: "gemini-3.8-flash",
            maxOutputTokens: 2048,
        });
    }
    return gemini;
};

const getGrok = () => {
    if (!grok) {
        grok = new ChatOpenRouter({
            model: "x-ai/grok-4.3",
            temperature: 0.3,
            maxTokens: 2500,
        });
    }
    return grok;
};

const getDeepseek = (maxTokens = 2500) => {
    if (!deepseekModels.has(maxTokens)) {
        deepseekModels.set(maxTokens, new ChatOpenRouter({
            model: "deepseek/deepseek-chat",
            temperature: 0,
            maxTokens,
        }));
    }
    return deepseekModels.get(maxTokens);
};

export const getModel = async (agent) => {
    switch (agent) {
        case "chat":
            return getGrok();
        case "search":
            return getGrok();
        case "image":
            return getGemini();
        case "pdf":
        case "pdfRag":
            return getDeepseek()
        case "ppt":
            return getDeepseek(6000);
        case "coding":
            return getDeepseek();
        case "imageAnalyzer":
            return getGemini();
        default:
            return getDeepseek();
    }
};