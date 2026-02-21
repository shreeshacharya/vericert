
import { GoogleGenAI, Type } from "@google/genai";

export const analyzeCertificate = async (imageBase64: string): Promise<any> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: imageBase64,
          },
        },
        {
          text: `Act as a forensic document expert. Analyze this academic result sheet or certificate.
          
          1. OCR Extraction (STRICT RULES):
             - studentName: Full name as printed.
             - certificateId: The unique identifier (USN or Register Number). CRITICAL: Return ONLY the alphanumeric code. Do NOT include labels like "USN:", "Reg No:", or spaces. Example: "4MW22CS183".
             - institution: The university or college name.
             - graduationYear: The 4-digit year of examination or issue.
          
          2. Forensic Check:
             - Evaluate text alignment, font consistency, and potential image manipulation around the student name and USN.
          
          3. Return as a JSON object.`
        }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          studentName: { type: Type.STRING },
          degreeName: { type: Type.STRING },
          institution: { type: Type.STRING },
          graduationYear: { type: Type.NUMBER },
          certificateId: { type: Type.STRING, description: "The clean alphanumeric USN or Register Number" },
          tamperingDetected: { type: Type.BOOLEAN },
          tamperingScore: { type: Type.NUMBER },
          forensicNotes: { type: Type.STRING }
        },
        required: ["studentName", "certificateId"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  return JSON.parse(text);
};
