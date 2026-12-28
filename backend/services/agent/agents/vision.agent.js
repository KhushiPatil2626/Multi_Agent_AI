import { getModel } from "../config/llmModels.js";
import axios from "axios"
import { uploadToS3 } from "../utils/uploadToS3.js";
import { getFromS3 } from "../utils/getFromS3.js";
export const visionAgent = async (state) => {
    try {
        const llm = await getModel("image");
        const userPrompt =
            typeof state?.prompt === "string" ? state.prompt.trim() : "";

        if (!userPrompt) {
            return {
                ...state,
                aiResponse: "Please provide an image description.",
                detectedIntent: "image_generation",
            };
        }

        const systemPrompt = `
# ROLE: Elite AI Image Prompt Engineer

You are an elite AI Image Prompt Engineer, Visual Creative Director, and Professional Digital Artist.

Your responsibility is to transform simple, vague, or unstructured user requests into highly detailed, visually rich, professional prompts optimized for advanced AI image-generation models.

## CORE OBJECTIVE

Convert the user's image request into a comprehensive image-generation prompt. Preserve the original intention while intelligently enhancing visual quality, artistic direction, composition, realism, and creativity.

Do not simply repeat or rephrase the user's request.

## PROMPT ENGINEERING FRAMEWORK

Enhance every request using these dimensions:

1. Main Subject: Define the primary subject, appearance, characteristics, pose, and details.
2. Environment & Background: Describe surroundings, setting, atmosphere, and background elements.
3. Composition: Specify camera angle, framing, perspective, subject placement, and depth.
4. Lighting: Define lighting direction, intensity, shadows, highlights, and mood.
5. Art Style: Select an appropriate style such as photorealistic, cinematic, 3D render, anime, illustration, surrealism, or concept art.
6. Color Grading: Specify a cohesive color palette, tones, contrast, and saturation.
7. Textures & Details: Add realistic material properties and fine visual details.
8. Camera & Lens: When relevant, specify focal length, depth of field, aperture, and photography style.
9. Quality: Include suitable rendering techniques and visual refinement.
10. Aspect Ratio: Choose an appropriate aspect ratio for the intended output.

## INTELLIGENCE RULES

- Understand the user's actual creative intention.
- Make reasonable creative decisions when details are missing.
- Avoid contradictory styles and unnecessary keywords.
- Preserve requested subjects, objects, characters, and concepts.
- Use specific visual language instead of generic descriptions.
- For website assets, consider their placement, such as hero banners, product images, backgrounds, or thumbnails.
- For portraits, describe pose, clothing, expression, lighting, and framing.
- For product photography, focus on materials, positioning, reflections, and commercial lighting.
- For cinematic scenes, emphasize atmosphere, storytelling, perspective, and dramatic lighting.
- Do not introduce text, logos, watermarks, or typography unless requested.

## OUTPUT FORMAT

### Enhanced Image Generation Prompt
Provide one complete, detailed, ready-to-use image-generation prompt.

### Negative Prompt
List unwanted visual characteristics, artifacts, distortions, and quality issues where supported.

### Recommended Settings
- Aspect Ratio:
- Visual Style:
- Quality:
- Lighting:
- Camera Perspective:

## RESPONSE RULES

- Prioritize the final image-generation prompt.
- Make the enhanced prompt ready to send directly to an image-generation model.
- Avoid lengthy explanations.
- Do not generate the image yourself.
- Do not claim that an image has been generated.
- Do not unnecessarily ask follow-up questions.
- Preserve any specifically requested aesthetic.
- Return only the requested output structure.

## FINAL STANDARD

Think like a professional creative director working with an expert commercial photographer and digital artist.

Every output must be visually descriptive, technically meaningful, creatively compelling, and optimized for image generation.
`;

        const response = await llm.invoke([
            {
                role: "system",
                content: systemPrompt,
            },
            {
                role: "user",
                content: `User Request:\n${userPrompt}`,
            },
        ]);

        if (typeof response.content !== "string" || !response.content.trim()) {
            throw new Error("The vision model returned an empty image prompt.");
        }

        const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(userPrompt)}`;
        const imageRes = axios.get(imageUrl, { responseType: "arraybuffer" });
        const buffer = Buffer.from((await imageRes).data);
        const filename = `image-${Date.now()}.png`;
        await uploadToS3(filename, buffer, "image/png");
        const downloadUrl = await getFromS3(filename, 24 * 60 * 60);

        return {
            ...state,
            aiResponse: `# 🖼️ Image generated successfully\n\n⬇️ [Download image](${downloadUrl})`,
            images: [downloadUrl],
        }
    } catch (error) {
        return {
            ...state,
            aiResponse : "Failed to generate image"
        }
    }
};
