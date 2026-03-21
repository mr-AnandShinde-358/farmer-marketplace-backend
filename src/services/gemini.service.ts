// backend/src/services/gemini.service.ts

import axios from 'axios';

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_MODEL = 'gpt-4o-mini';

export const generateProductDescription = async (
  productName: string
): Promise<string> => {
  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: OPENAI_MODEL,
        messages: [
          {
            role: 'user',
            content: `You are a helpful assistant for a farmer marketplace app. Generate a short, appealing product description (2-3 sentences) for "${productName}". Focus on quality, freshness, and farm-to-table appeal. Keep it simple and friendly. Reply in English only.`,
          },
        ],
        max_tokens: 100,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
      }
    );

    return response.data.choices[0].message.content ?? '';
  } catch (error) {
    console.error('OpenAI error:', error);
    throw new Error('Failed to generate description');
  }
};