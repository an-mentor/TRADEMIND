import { GoogleGenAI, Type, Schema } from "@google/genai";
import { MindMapNode } from '../types';

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// We need a recursive schema, but simple object nesting is safer to define explicitly for the API
// to ensure it adheres to the structure we want without complex recursive type definitions in the schema object.
// We will use a robust prompt to enforce the structure and a loose JSON schema.

const promptSystemInstruction = `
You are an expert visual thinker and mind map generator. 
Your goal is to create a detailed, hierarchical mind map structure based on a user's topic.
The output must be a JSON object representing the root node.
Each node must have:
- "label": A concise title for the node (1-4 words).
- "description": A brief explanation (10-15 words).
- "children": An array of child nodes.

Structure the map to have at least 3 levels of depth where appropriate.
Ensure the content is educational, accurate, and structured logically.
`;

const schema: Schema = {
  type: Type.OBJECT,
  properties: {
    label: { type: Type.STRING },
    description: { type: Type.STRING },
    children: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          description: { type: Type.STRING },
          children: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                description: { type: Type.STRING },
                children: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                       label: { type: Type.STRING },
                       description: { type: Type.STRING },
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
};

export const generateMindMapContent = async (topic: string): Promise<MindMapNode> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a mind map for the topic: "${topic}".`,
      config: {
        systemInstruction: promptSystemInstruction,
        responseMimeType: 'application/json',
        responseSchema: schema,
        temperature: 0.7,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error('No response from Gemini.');
    }

    const data = JSON.parse(text);
    return addIdsToNodes(data);
  } catch (error) {
    console.error("Gemini generation error:", error);
    throw error;
  }
};

// Helper to ensure every node has a unique ID for D3/React keys
const addIdsToNodes = (node: any, prefix = 'n'): MindMapNode => {
  const id = `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
  const newNode: MindMapNode = {
    id,
    label: node.label || 'Untitled',
    description: node.description || '',
    children: [],
  };

  if (node.children && Array.isArray(node.children)) {
    newNode.children = node.children.map((child: any, index: number) => 
      addIdsToNodes(child, `${id}-${index}`)
    );
  }

  return newNode;
};
