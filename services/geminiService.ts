import { GoogleGenAI, Chat } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../types";

let ai: GoogleGenAI | null = null;

const getAiClient = (): GoogleGenAI => {
  if (!ai) {
    // Initialize the client lazily
    // CRITICAL: The API key must be available in process.env.API_KEY
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return ai;
};

/**
 * Creates a new chat session with the specific system instruction for mental health.
 */
export const createChatSession = (): Chat => {
  const client = getAiClient();
  return client.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.7, // Slightly creative but grounded
      topK: 40,
      topP: 0.95,
    },
  });
};

/**
 * Sends a message to the existing chat session and returns the response text.
 */
export const sendMessageToGemini = async (chat: Chat, message: string): Promise<string> => {
  try {
    const result = await chat.sendMessage({ message });
    return result.text || "I'm here with you, but I'm having trouble finding the right words properly right now. Could you please say that again?";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Unable to connect to the support service.");
  }
};