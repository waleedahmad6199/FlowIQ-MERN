/**
 * -------------------------------------------------------
 * File: groq.config.ts
 *
 * Purpose:
 * Stores configuration settings for the Groq AI integration.
 *
 * Responsibilities:
 * - Define the Groq API key and default model
 * -------------------------------------------------------
 */

/**
 * Interface for Groq AI SDK configuration.
 */
export interface GroqConfig {
  apiKey: string;
  model: string;
}

/**
 * Instantiated Groq configuration with environment variable fallbacks.
 */
export const groqConfig: GroqConfig = {
  apiKey: process.env.GROQ_API_KEY || '',
  model: process.env.GROQ_MODEL || 'llama3-70b-8192',
};

export default groqConfig;
