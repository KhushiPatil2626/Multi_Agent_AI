import axios from "axios"
import { graph } from "../graph/graph.js"
import { addMessage } from "../config/memory.js";
import redis from "../../../shared/redis/redis.js";
export const agent = async (req, res) => {
    let stage = "saving the user message";
    try {
        const { prompt, conversationId, agent = "auto" } = req.body;

        if (!prompt?.trim() || !conversationId) {
            return res.status(400).json({ message: "A prompt and conversationId are required." });
        }
        const supportedAgents = new Set(["auto", "chat", "search", "coding", "pdf", "ppt", "vision"]);
        if (!supportedAgents.has(agent)) {
            return res.status(400).json({ message: "The selected agent is not supported." });
        }

        stage = "updating the user message cache";


        stage = "saving the user message";
        await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
            conversationId,
            role: "user",
            content: prompt,
        })

        stage = "running the agent graph";
        const result = await graph.invoke({
            prompt,
            conversationId,
            agent,
        });
        const response = result.aiResponse;
        const images = Array.isArray(result.images)
            ? result.images
                .map((image) => typeof image === "string" ? image : image?.url)
                .filter((url) => typeof url === "string" && url.length > 0)
            : [];
        if (typeof response !== "string") {
            stage = "validating the agent response";
            throw new Error("The selected agent did not return a text response. Check whether that agent is implemented.");
        }

        stage = "updating the assistant message cache";
        await addMessage(conversationId, "user", prompt);
        await addMessage(conversationId, "assistant", response);

        stage = "saving the assistant message";
        await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
            conversationId,
            role: "assistant",
            content: response,
            images
        })
        return res.status(200).json(
            {
                aiResponse: response,
                images,
            }
        );


    } catch (error) {
        console.error(`Agent request failed while ${stage}:`, error);
        const response = { message: "Unable to generate an agent response." };
        if (process.env.NODE_ENV !== "production") {
            response.stage = stage;
            response.detail = error.message;
        }
        return res.status(500).json(response);
    }
}