import { ChatGroq } from "@langchain/groq";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOpenRouter } from "@langchain/openrouter";

let groq;
let gemini;
let grok;
let deepseek;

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
            model: "x-ai/grok-4",
            temperature: 0.3,
            maxTokens: 2500,
        });
    }
    return grok;
};

const getDeepseek = () => {
    if (!deepseek) {
        deepseek = new ChatOpenRouter({
            model: "deepseek/deepseek-chat",
            temperature: 0,
            maxTokens: 2500,
        });
    }
    return deepseek;
};

export const getModel = async (agent) => {
    switch (agent) {
        case "chat":
            return getDeepseek();
        case "search":
            return getDeepseek();
        case "image":
            return getDeepseek();
        case "coding":
            return getDeepseek();
        case "grok":
            return getDeepseek();
        case "router":
            return getDeepseek();
        default:
            return getDeepseek();
    }
};