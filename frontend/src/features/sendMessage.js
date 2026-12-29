import api from "../utils/axios";

async function sendMessage({ prompt, conversationId, agent = 'auto', images = [], file = null }) {
    if ((!prompt?.trim() && images.length === 0 && !file) || !conversationId) {
        throw new Error("A message or attachment and conversation are required.");
    }

    let data;
    try {
        if (images.length > 0 || file) {
            const formData = new FormData();
            formData.append('prompt', prompt || '');
            formData.append('conversationId', conversationId);
            formData.append('agent', agent);

            if (file) {
                formData.append('file', file);
            }
            images.forEach((image) => {
                formData.append('images', image);
            });

            ({ data } = await api.post("/api/agent/chat", formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            }));
        } else {
            // Regular JSON request without images
            ({ data } = await api.post("/api/agent/chat", { prompt, conversationId, agent }));
        }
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
    return { 
        ...(typeof data === "object" && data ? data : {}), 
        aiResponse,
        images: data?.images || []
    };
}

export default sendMessage;