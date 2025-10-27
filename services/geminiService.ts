import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import { AspectRatio } from "../types";

const createAiClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateWallpapers = async (prompt: string, aspectRatio: AspectRatio): Promise<string[]> => {
  const ai = createAiClient();
  
  const fullPrompt = `${prompt}, phone wallpaper, cinematic, high detail, professional photography. A single coherent image, not a collage, not a grid, no multiple panels.`;

  try {
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: fullPrompt,
        config: {
          numberOfImages: 4,
          aspectRatio: aspectRatio,
          outputMimeType: 'image/jpeg',
        },
    });
    
    if (response.generatedImages && response.generatedImages.length > 0) {
      return response.generatedImages.map(img => img.image.imageBytes);
    }
    return [];

  } catch (error) {
    console.error("Error generating images:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to generate images: ${error.message}`);
    }
    throw new Error("An unknown error occurred during image generation.");
  }
};

export const editWallpaper = async (base64ImageData: string, prompt: string): Promise<string> => {
    const ai = createAiClient();

    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: base64ImageData,
                            mimeType: 'image/jpeg',
                        },
                    },
                    {
                        text: prompt,
                    },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                return part.inlineData.data;
            }
        }
        throw new Error("No image was generated from the edit.");
    } catch (error) {
        console.error("Error editing image:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to edit image: ${error.message}`);
        }
        throw new Error("An unknown error occurred during image editing.");
    }
};