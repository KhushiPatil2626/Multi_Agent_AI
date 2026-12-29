import { createHash } from "crypto";
import { Pinecone } from "@pinecone-database/pinecone";

let pineconeClient;

const getPineconeClient = () => {
    const apiKey = process.env.PINECONE_API_KEY;
    if (!apiKey) {
        throw new Error("PINECONE_API_KEY is required for PDF RAG.");
    }

    pineconeClient ??= new Pinecone({ apiKey });
    return pineconeClient;
};

export const getConversationNamespace = (conversationId) => {
    if (typeof conversationId !== "string" || !conversationId.trim()) {
        throw new Error("A conversationId is required to isolate PDF embeddings.");
    }

    const hash = createHash("sha256").update(conversationId).digest("hex");
    return `conversation-${hash}`;
};

export const getPdfTextField = () => process.env.PINECONE_TEXT_FIELD?.trim() || "chunk_text";

export const getPdfIndex = (namespace) => {
    const indexName = process.env.PINECONE_INDEX_NAME;
    if (!indexName) {
        throw new Error("PINECONE_INDEX_NAME is required for PDF RAG.");
    }

    return getPineconeClient().index({
        name: indexName,
        namespace,
    });
};
