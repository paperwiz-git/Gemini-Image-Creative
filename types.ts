
export interface Character {
  id: string;
  name: string;
  prompt: string;
  baseImage: {
    base64: string;
    mimeType: string;
  } | null;
}

export interface Scene {
  scene_number: number;
  description: string;
  primary_character: string;
  image_prompt: string;
  generatedImage: string | null;
}

export interface ChatMessage {
    role: 'user' | 'model';
    parts: [{ text: string }];
}
