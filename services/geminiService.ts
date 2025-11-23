import { GoogleGenAI, Content, Part } from "@google/genai";
import { Message } from "../types";
import { SYSTEM_INSTRUCTION } from "../constants";

// Helper to construct the content array for the stateless generateContent call
// which effectively acts as our "Chat with History + Context" mechanism.
const buildPromptContents = (
  fileBase64: string,
  history: Message[],
  currentQuestion: string
): Content[] => {
  const contents: Content[] = [];

  // 1. The Document Context (First user message)
  // We treat the document as the first "User" message containing the file.
  const filePart: Part = {
    inlineData: {
      mimeType: 'application/pdf',
      data: fileBase64
    }
  };

  const contextPromptPart: Part = {
    text: "Here is the document I would like you to analyze. Please use this document to answer all subsequent questions."
  };

  contents.push({
    role: 'user',
    parts: [filePart, contextPromptPart]
  });

  // 2. Model acknowledgement (Simulated to keep chat structure sane for the model)
  contents.push({
    role: 'model',
    parts: [{ text: "I have analyzed the document. Please ask your questions." }]
  });

  // 3. Chat History
  history.forEach(msg => {
    contents.push({
      role: msg.role,
      parts: [{ text: msg.text }]
    });
  });

  // 4. Current Question
  contents.push({
    role: 'user',
    parts: [{ text: currentQuestion }]
  });

  return contents;
};

export const generateDocumentResponse = async (
  apiKey: string,
  fileBase64: string,
  history: Message[],
  question: string
): Promise<string> => {
  try {
    if (!apiKey) {
      throw new Error("API Key is missing.");
    }

    const ai = new GoogleGenAI({ apiKey });
    
    // Construct the full conversation including the file
    const contents = buildPromptContents(fileBase64, history, question);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.3, // Lower temperature for more factual/retrieval-based answers
      }
    });

    if (response.text) {
        return response.text;
    } else {
        return "I read the document but couldn't generate a text response. It might be an image-only PDF or empty.";
    }

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to generate response.");
  }
};
