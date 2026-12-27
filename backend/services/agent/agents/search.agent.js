import { serachTool } from "../config/tavily.js";

export const searchAgent = async (state) => {
    const results = await serachTool.invoke({
        query: state.prompt
    });
    console.log(results);
    return {
        ...state,
        searchResults: results,
        images: results.images || []
    };
};