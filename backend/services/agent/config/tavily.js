import { TavilySearch } from "@langchain/tavily";
import dotenv from "dotenv";

dotenv.config();

export const serachTool = new TavilySearch({
  apiKey: process.env.TAVILY_API_KEY,
  maxResults: 5,
  topic: "general",
  includeImages: true
});