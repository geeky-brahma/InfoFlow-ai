import { FileWithContent } from '../types';

declare global {
  interface Window {
    pdfjsLib: any;
  }
}

export const extractTextFromFile = async (file: File): Promise<FileWithContent> => {
  const fileType = file.type === 'application/pdf' ? 'pdf' : 'txt';

  try {
    let text = '';
    if (fileType === 'pdf') {
      text = await readPdfText(file);
    } else {
      text = await readTextFile(file);
    }

    return {
      file,
      content: text,
      type: fileType,
    };
  } catch (error) {
    console.error(`Error reading file ${file.name}:`, error);
    throw new Error(`Failed to extract text from ${file.name}`);
  }
};

const readTextFile = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => resolve(event.target?.result as string || '');
    reader.onerror = (error) => reject(error);
    reader.readAsText(file);
  });
};

const readPdfText = async (file: File): Promise<string> => {
  if (!window.pdfjsLib) {
    throw new Error("PDF.js library not loaded");
  }

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let fullText = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item: any) => item.str).join(' ');
    fullText += `--- Page ${i} ---\n${pageText}\n\n`;
  }

  return fullText;
};
