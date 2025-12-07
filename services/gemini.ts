import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateInfographicHtml = async (
  extractedText: string,
  urls: string[],
  userPrompt: string
): Promise<string> => {
  const client = getClient();
  const modelId = 'gemini-3-pro-preview';

  let promptContent = `
    You are an expert Information Designer and Creative Frontend Engineer. 
    Your goal is to transform the provided content into a highly engaging, ANIMATED, "HANDWRITTEN/SKETCH-NOTE" style HTML infographic.
    
    SOURCE MATERIAL:
    ${extractedText ? `\n--- START OF FILE CONTENT ---\n${extractedText}\n--- END OF FILE CONTENT ---\n` : ''}
    ${urls.length > 0 ? `\n--- EXTERNAL URLS TO REFERENCE ---\n${urls.join('\n')}\n` : ''}
    ${userPrompt ? `\n--- USER INSTRUCTIONS ---\n${userPrompt}\n` : ''}

    TASK:
    1. Analyze the source material.
    2. Extract key topics, statistics, timelines, comparisons, and "how-to" steps.
    3. Generate a SINGLE HTML snippet that visualizes this information.

    DESIGN AESTHETIC - "FUNKY HANDWRITTEN SKETCH":
    - The design MUST look like a beautiful hand-drawn sketch note or doodle infographic.
    - FONTS: Import and use 'Patrick Hand', 'Permanent Marker', or 'Kalam' from Google Fonts. 
      - Use 'Permanent Marker' for big titles.
      - Use 'Patrick Hand' or 'Kalam' for body text.
    - SHAPES: Use CSS border-radius to create imperfect, sketchy boxes. 
      - Example: \`border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px;\`
    - BORDERS: Use \`border: 2px solid #2d3748\` (or varying widths).
    - SHADOWS: Use hard, offset shadows to look like stickers or paper cutouts.
      - Example: \`box-shadow: 4px 4px 0px rgba(0,0,0,0.2);\`
    - COLORS: Use a vibrant, marker-pen palette (highlighter yellow, pastel pink, sky blue, mint green) on a paper-texture or off-white background (#fdfbf7).
    - BACKGROUND: CSS radial-gradient or subtle pattern to simulate paper.

    HTML OUTPUT REQUIREMENTS:
    - Return ONLY the raw HTML code. Do NOT wrap in markdown \`\`\`html blocks.
    - Do NOT include <html>, <head>, or <body> tags. Start with a container <div id="infographic-root">.
    - CSS: Use <style> tags inside the snippet. 
    - INTERACTIVITY & ANIMATION:
      - Use CSS @keyframes for "hand-drawn" entrance animations (wobble, fade-in up).
      - Add hover effects on cards (wiggle, scale up, shadow shift).
      - Use <details> and <summary> for collapsible sections with a "Click to reveal" handwritten feel.
    
    IMPORTANT: The output will be injected into a Shadow DOM. Ensure CSS targets #infographic-root and its children.
  `;

  try {
    const response = await client.models.generateContent({
      model: modelId,
      contents: promptContent,
      config: {
        tools: urls.length > 0 ? [{ googleSearch: {} }] : [],
        systemInstruction: "You are a creative designer specializing in sketch-note style web graphics.",
      },
    });

    let html = response.text || "";
    html = html.replace(/```html/g, '').replace(/```/g, '');
    return html;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate infographic. Please try again.");
  }
};

export const createChatSession = (contextText: string) => {
  const client = getClient();
  const modelId = 'gemini-2.5-flash';

  const chat = client.chats.create({
    model: modelId,
    config: {
      systemInstruction: `You are a knowledgeable and helpful AI assistant embedded within an infographic generator app. 
      
      The user is viewing an infographic derived from the following Source Material:
      === SOURCE MATERIAL START ===
      ${contextText.slice(0, 50000)} 
      === SOURCE MATERIAL END ===

      Your Goal: Help the user understand the topic deeply and clear any doubts.
      
      Guidelines:
      1. Use the Source Material as your primary reference to ensure accuracy regarding the specific document provided.
      2. However, you are FREE to use your general knowledge to explain concepts, define terms, give examples, or answer related questions that might not be explicitly in the text.
      3. Be concise, friendly, and conversational.
      4. If the user asks something completely unrelated to the topic, you can still answer it, but briefly mention that it's outside the scope of the current infographic.`,
    },
  });

  return chat;
};