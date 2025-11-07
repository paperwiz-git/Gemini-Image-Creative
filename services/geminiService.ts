
import { GoogleGenAI, Type, Modality, Chat } from "@google/genai";
import type { ChatMessage, Scene } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });
let chatInstance: Chat | null = null;

export const analyzeScript = async (script: string, characters: string[]): Promise<Scene[]> => {
  try {
    const prompt = `Analyze the following script and break it down into scenes. For each scene, provide a scene number, a brief description, the primary character involved (must be one of ${characters.join(', ')} or 'None'), and a detailed, visually descriptive prompt for an image generation model to create a visual representation of that scene. The image prompt should be a single, concise paragraph.

Script:
---
${script}
---

Respond with a JSON array of objects. Do not include any markdown formatting.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 32768 },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              scene_number: { type: Type.INTEGER },
              description: { type: Type.STRING },
              primary_character: { type: Type.STRING },
              image_prompt: { type: Type.STRING },
            },
            required: ["scene_number", "description", "primary_character", "image_prompt"],
          },
        },
      },
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    return result.map((scene: any) => ({ ...scene, generatedImage: null }));

  } catch (error) {
    console.error("Error analyzing script:", error);
    throw new Error("Failed to analyze script. Please check the console for details.");
  }
};


export const generateImage = async (prompt: string, aspectRatio: string): Promise<string> => {
  try {
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: aspectRatio as "1:1" | "3:4" | "4:3" | "9:16" | "16:9",
        },
    });

    const base64ImageBytes = response.generatedImages[0].image.imageBytes;
    return `data:image/jpeg;base64,${base64ImageBytes}`;
  } catch (error) {
    console.error("Error generating image:", error);
    throw new Error("Failed to generate image.");
  }
};

export const editImage = async (prompt: string, image: { data: string, mimeType: string }): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: image },
          { text: prompt },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image found in response");
  } catch (error) {
    console.error("Error editing image:", error);
    throw new Error("Failed to edit image.");
  }
};

export const startChat = (history: ChatMessage[]) => {
    chatInstance = ai.chats.create({
        model: 'gemini-2.5-flash',
        history: history,
    });
};

export const sendMessage = async (message: string): Promise<string> => {
  if (!chatInstance) {
    startChat([]);
  }
  if (!chatInstance) { // for typescript null check
    throw new Error("Chat not initialized");
  }
  try {
    const response = await chatInstance.sendMessage({ message });
    return response.text;
  } catch (error) {
    console.error("Error sending message:", error);
    throw new Error("Failed to get response from chatbot.");
  }
};
