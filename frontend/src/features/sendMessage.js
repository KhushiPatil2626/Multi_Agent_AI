import api from "../utils/axios";

async function sendMessage({ prompt, conversationId, agent = 'auto' }) {
    if (!prompt?.trim() || !conversationId) {
        throw new Error("A message and conversation are required.");
    }

    let data;
    try {
        ({ data } = await api.post("/api/agent/chat", { prompt, conversationId, agent }));
    } catch (error) {
        console.error(
            "Agent request failed:",
            error.response?.data || error.message || error
        );
        throw error;
    }

    const aiResponse = typeof data === "string" ? data : data?.aiResponse;

    if (typeof aiResponse !== "string") {
        throw new Error("The agent returned an invalid response.");
    }

    console.log("AI response:", aiResponse);
    return { ...(typeof data === "object" && data ? data : {}), aiResponse };
}

export default sendMessage;