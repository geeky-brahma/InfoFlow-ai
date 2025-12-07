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
    You are an expert Information Designer and Frontend Engineer. 
    Your goal is to transform the provided content into a high-quality, animated, interactive HTML infographic.
    
    SOURCE MATERIAL:
    ${extractedText ? `\n--- START OF FILE CONTENT ---\n${extractedText}\n--- END OF FILE CONTENT ---\n` : ''}
    ${urls.length > 0 ? `\n--- EXTERNAL URLS TO REFERENCE ---\n${urls.join('\n')}\n` : ''}
    ${userPrompt ? `\n--- USER INSTRUCTIONS ---\n${userPrompt}\n` : ''}

    TASK:
    1. Analyze the source material.
    2. Extract key topics, statistics, timelines, comparisons, and "how-to" steps.
    3. Generate a SINGLE HTML snippet that visualizes this information.

    HTML OUTPUT REQUIREMENTS:
    - Return ONLY the raw HTML code. Do NOT wrap in markdown \`\`\`html blocks.
    - Do NOT include <html>, <head>, or <body> tags. Start with a container <div id="infographic-root">.
    - CSS: Use <style> tags inside the snippet. 
    - STYLING:
      - Use a modern, professional color palette (e.g., deep blues, teals, clean whites, soft grays) or match the mood of the content.
      - Fonts: Use system sans-serif fonts or import Google Fonts (Inter, Roboto, Open Sans) in the <style>.
      - Responsive: Must look good on mobile (stacked) and desktop (grid/columns).
    - INTERACTIVITY & ANIMATION:
      - Use CSS @keyframes for entrance animations (fade-in up, slide in).
      - Add hover effects on cards (scale up, shadow).
      - If appropriate, use <details> and <summary> for collapsible FAQs or extra details.
      - If there are stats, create simple CSS bar charts or pie charts using divs and gradients.
    - STRUCTURE:
      - Header: Title, Subtitle, Intro.
      - Sections: Distinct sections with clear headings.
      - Footer: Summary or Credits.
    
    IMPORTANT: The output will be injected into a Shadow DOM, so standard global styles won't apply. Ensure your CSS targets the elements correctly within the #infographic-root container.
  `;

  try {
    const response = await client.models.generateContent({
      model: modelId,
      contents: promptContent,
      config: {
        // Use Google Search if URLs are provided to fetch content contextually
        tools: urls.length > 0 ? [{ googleSearch: {} }] : [],
        systemInstruction: "You are a world-class frontend developer and information designer.",
      },
    });

    let html = response.text || "";
    
    // Cleanup: Remove markdown code blocks if the model accidentally includes them
    html = html.replace(/```html/g, '').replace(/```/g, '');
    
    return html;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate infographic. Please try again.");
  }
};