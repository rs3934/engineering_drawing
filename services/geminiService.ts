import { GoogleGenAI } from "@google/genai";
import { ReviewConfig } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Converts a File object to a Base64 string.
 */
const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeDrawing = async (
  file: File, 
  userPrompt: string,
  config: ReviewConfig
): Promise<string> => {
  try {
    const imagePart = await fileToGenerativePart(file);

    let systemInstructionText = `
      You are a Senior Lead Engineer and Technical Drafter with over 20 years of experience in GD&T (Geometric Dimensioning and Tolerancing), ANSI Y14.5, and ISO standards.
      
      Your goal is to review engineering drawings, schematics, and sketches provided by the user.
      
      Analyze the image for:
      1. **Clarity & Legibility**: Are lines, text, and views clear?
      2. **Projection Errors**: Are orthographic projections consistent?
      3. **Dimensioning**: Check for missing, redundant, or confusing dimensions.
      4. **Standards Compliance**: Flag obvious violations of standard drawing practices.
      5. **Safety & Manufacturability**: Highlight potential issues in making this part.

      Format your response in Markdown with clear headings:
      - ## Executive Summary
      - ## Detailed Observations
      - ## Critical Issues (if any)
      - ## Recommendations for Improvement
    `;

    if (config.focusArea === 'dimensions') {
      systemInstructionText += "\n\nFOCUS HEAVILY on dimensioning logic, baselines, and chain dimensioning errors.";
    } else if (config.focusArea === 'tolerances') {
      systemInstructionText += "\n\nFOCUS HEAVILY on fits, tolerances, and surface finish symbols.";
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Using Pro for complex visual reasoning and STEM tasks
      contents: {
        parts: [
          imagePart,
          { text: userPrompt || "Please perform a comprehensive review of this engineering drawing." }
        ]
      },
      config: {
        systemInstruction: systemInstructionText,
        temperature: 0.4, // Lower temperature for more analytical/factual responses
      }
    });

    return response.text || "No analysis could be generated.";
  } catch (error) {
    console.error("Error analyzing drawing:", error);
    throw new Error("Failed to analyze the drawing. Please try again.");
  }
};