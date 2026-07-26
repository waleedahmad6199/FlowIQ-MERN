/**
 * -------------------------------------------------------
 * File: ai.service.ts
 *
 * Purpose:
 * External integration with the Groq AI API for generative capabilities.
 *
 * Responsibilities:
 * - Construct prompts targeting project management task generation
 * - Parse and sanitize AI JSON responses into strongly-typed interfaces
 * - Expose generated logical task dependencies and metadata
 * -------------------------------------------------------
 */
import groqConfig from "@/config/groq.config";

export interface GeneratedTask {
  name: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dependsOn?: string[];
  startDate?: string;
  dueDate?: string;
  delayedAt?: string | null;
}

export const aiService = {
  /**
   * Prompts the configured LLM to scaffold a project outline into discrete tasks.
   * Forces the model to return valid JSON representing an array of `GeneratedTask` objects.
   * 
   * @param description A high-level summary of the project goals
   * @returns An array of intelligently generated task definitions
   */
  async generateTasks(description: string): Promise<GeneratedTask[]> {
    if (!groqConfig.apiKey) {
      throw Object.assign(new Error('GROQ_API_KEY is not configured'), { statusCode: 500 });
    }

    const prompt = `You are a project management assistant. Based on the following project description, generate a list of 5-8 tasks that would be needed to complete this project. Return ONLY a valid JSON array of objects. Each object must have "name", "description", "priority", and optionally "dependsOn" (array of task names this depends on), "startDate" (ISO date string), "dueDate" (ISO date string), and "delayedAt" (null or ISO date string if the task is already delayed). Priority must be one of: low, medium, high, urgent. Identify logical dependencies between tasks.

Project description: "${description}"

Example response format:
[
  {
    "name": "Task name here",
    "description": "Brief description of what this task involves",
    "priority": "high",
    "dependsOn": ["Name of another task"],
    "startDate": "2026-07-06T00:00:00.000Z",
    "dueDate": "2026-07-10T00:00:00.000Z",
    "delayedAt": null
  }
]`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${groqConfig.apiKey}`,
      },
      body: JSON.stringify({
        model: groqConfig.model,
        messages: [
          { role: 'system', content: 'You are a project management assistant that generates tasks from project descriptions. Always respond with valid JSON only.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 2048,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('GROQ API error:', response.status, errorText);
      throw Object.assign(new Error('Failed to generate tasks from AI'), { statusCode: 502 });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';

    try {
      // Strip markdown code block formatting to safely parse raw JSON
      const cleaned = content.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
      const tasks: GeneratedTask[] = JSON.parse(cleaned);

      if (!Array.isArray(tasks) || tasks.length === 0) {
        throw new Error('No tasks generated');
      }

      return tasks.map((t, i) => ({
        name: t.name || `Task ${i + 1}`,
        description: t.description || '',
        priority: ['low', 'medium', 'high', 'urgent'].includes(t.priority) ? t.priority : 'medium',
        dependsOn: Array.isArray(t.dependsOn) ? t.dependsOn.filter((d) => typeof d === 'string') : undefined,
        startDate: t.startDate || undefined,
        dueDate: t.dueDate || undefined,
        delayedAt: t.delayedAt ?? undefined,
      }));
    } catch (parseError) {
      console.error('Failed to parse GROQ response:', content);
      throw Object.assign(new Error('Failed to parse AI-generated tasks'), { statusCode: 502 });
    }
  },
};

export default aiService;
