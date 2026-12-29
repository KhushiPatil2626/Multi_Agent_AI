import axios from "axios";
import { unlink } from "fs/promises";
import { graph } from "../graph/graph.js";
import { addMessage } from "../config/memory.js";

export const agent = async (req, res) => {
    let stage = "validating the request";
    const uploadedFiles = Object.values(req.files || {}).flat();
    const files = req.files?.images || [];
    const file = req.files?.file?.[0] || files[0];
    try {
        const { conversationId, agent = "auto" } = req.body;
        const prompt = req.body.prompt?.trim()
            || (file?.mimetype === "application/pdf"
                ? "Summarize this PDF."
                : file?.mimetype?.startsWith("image/")
                    ? "Analyze this image in detail."
                    : file && /\.(ppt|pptx)$/i.test(file.originalname)
                        ? `I uploaded this PowerPoint file: ${file.originalname}.`
                        : "");
        if (!prompt || !conversationId) {
            return res.status(400).json({ message: "A prompt or supported file and conversationId are required." });
        }
        const supportedAgents = new Set(["auto", "chat", "search", "coding", "pdf", "pdfRag", "ppt", "vision"]);
        if (!supportedAgents.has(agent)) {
            return res.status(400).json({ message: "The selected agent is not supported." });
        }

        stage = "saving the user message";
        const attachments = file
            ? [{
                name: file.originalname,
                contentType: file.mimetype,
                size: file.size,
            }]
            : [];
        await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
            conversationId,
            role: "user",
            content: prompt,
            attachments,
        });

        stage = "updating the user message cache";
        await addMessage(conversationId, "user", prompt);

        stage = "running the agent graph";
        const result = await graph.invoke({
            prompt,
            conversationId,
            agent,
            file,
            files,
        });

        stage = "validating the agent response";
        const response = result.aiResponse;
        if (typeof response !== "string") {
            throw new Error("The selected agent did not return a text response. Check whether that agent is implemented.");
        }

        const images = Array.isArray(result.images)
            ? result.images
                .map((image) => (typeof image === "string" ? image : image?.url))
                .filter((url) => typeof url === "string" && url.length > 0)
            : [];

        const artifacts = Array.isArray(result.artifacts) ? result.artifacts : [];

        stage = "updating the assistant message cache";
        await addMessage(conversationId, "assistant", response);

        stage = "saving the assistant message";
        await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
            conversationId,
            role: "assistant",
            content: response,
            images,
            artifacts,
        });

        return res.status(200).json({
            aiResponse: response,
            images,
            artifacts,
            agent: result.agent ?? null,
            detectedIntent: result.detectedIntent ?? null,
        });

    } catch (error) {
        console.error(`Agent request failed while ${stage}:`, error);
        const response = { message: "Unable to generate an agent response." };
        if (process.env.NODE_ENV !== "production") {
            response.stage = stage;
            response.detail = error.message;
        }
        return res.status(500).json(response);
    } finally {
        for (const uploadedFile of uploadedFiles) {
            try {
                await unlink(uploadedFile.path);
            } catch (error) {
                if (error.code !== "ENOENT") {
                    console.error("Unable to remove uploaded file:", error);
                }
            }
        }
    }
};