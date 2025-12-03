
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { Car } from "@/types";

export const suggestTrip = async (destination: string, days: string, availableCarTypes: Car['type'][]): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `I am planning a ${days}-day car rental trip to ${destination}. 
    Based on this destination and trip duration, please suggest the best type of car to rent.
    The available car types are: ${availableCarTypes.join(', ')}.
    Also, provide a brief, exciting 2-3 sentence trip description to get me excited about the journey.
    `;
    
    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        recommendedCarType: {
          type: Type.STRING,
          description: `The best car type for the trip. Must be one of: ${availableCarTypes.join(', ')}.`,
          enum: availableCarTypes,
        },
        tripDescription: {
          type: Type.STRING,
          description: 'A 2-3 sentence exciting trip description.',
        },
      },
      required: ['recommendedCarType', 'tripDescription'],
    };

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.8,
      }
    });

    if (!response.text) {
      throw new Error("No response received from Gemini API.");
    }

    return response.text;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to get trip suggestion. Please try again later.");
  }
};
