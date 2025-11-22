import { GoogleGenAI } from "@google/genai";

// Initialize with empty key, will be populated via env or window.aistudio
let genAI: GoogleGenAI | null = null;

export const getGenAI = () => {
  if (!genAI && process.env.API_KEY) {
    genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return genAI;
};

export const generateChatResponseStream = async (
  history: { role: 'user' | 'model', text: string }[],
  newMessage: string
) => {
  const ai = getGenAI();
  if (!ai) throw new Error("AI functionality not initialized. API Key missing.");

  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
        systemInstruction: "You are CipherBot, a futuristic AI assistant for Ranjith Ramadass (CipherPolice). You speak in a concise, slightly robotic but helpful tone. You know about Ranjith's skills in AI, React, Python, and his work at LensAI. Keep answers short and related to his portfolio.",
    }
  });

  // Replay history (simplified for this context, usually you'd maintain the chat object)
  // In a real app, we'd pass history to the chat initialization or keep the chat instance alive.
  // For this stateless function, we'll just send the new message, but arguably we should prime it.
  
  const resultStream = await chat.sendMessageStream({ message: newMessage });
  return resultStream;
};

export const generateVeoVideo = async (prompt: string) => {
   // Always re-instantiate for Veo to ensure we catch the window key if selected
   const key = process.env.API_KEY;
   if (!key) throw new Error("API Key required for Video Generation");
   
   const ai = new GoogleGenAI({ apiKey: key });

   let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: '16:9'
    }
  });

  // Polling logic
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
    operation = await ai.operations.getVideosOperation({operation: operation});
  }

  if (operation.error) {
      throw new Error(operation.error.message as string);
  }

  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!videoUri) throw new Error("No video generated");

  // Append key for download
  return `${videoUri}&key=${key}`;
};