import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

function parseTriageJson(rawContent) {
  let text = rawContent.trim();
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/```[\s\S]*$/, '').trim();

  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    text = text.slice(firstBrace, lastBrace + 1);
  }

  const parsed = JSON.parse(text);
  const cleanReply = typeof parsed.reply === 'string'
    ? parsed.reply.replace(/\}\s*$/, '').trim()
    : 'Message received.';

  return {
    reply: cleanReply,
    steps: Array.isArray(parsed.steps) ? parsed.steps : []
  };
}

app.post('/api/triage', async (req, res) => {
  try {
    const { userMessage, scenario, history = [] } = req.body;

    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({
        reply: 'Signal relay interrupted. Conserve device power and maintain core temperature.',
        debug: 'Missing OPENROUTER_API_KEY',
        steps: []
      });
    }

    const recentHistory = Array.isArray(history) ? history.slice(-6) : [];

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://snow-aegis.onrender.com',
        'X-Title': 'Snow Aegis'
      },
      body: JSON.stringify({
        model: 'openrouter/free',
        messages: [
          {
            role: 'system',
            content: `You are Snow Aegis, a winter emergency triage assistant. Current scenario: ${scenario}.
Respond ONLY with raw valid JSON (no markdown, no extra text) with two keys:
1. "reply": A short, calm, direct response giving concrete, immediate guidance.
2. "steps": An array of 1 to 3 concise, actionable checklist items whenever the user describes an injury, cold exposure, or hazard, each with "text" (string) and "urgent" (boolean). Return [] only for casual greetings.`
          },
          ...recentHistory,
          { role: 'user', content: userMessage }
        ]
      })
    });

    const rawText = await response.text();

    if (!response.ok) {
      console.error('OpenRouter API Error:', response.status, rawText);
      return res.status(500).json({
        reply: 'Signal relay interrupted. Conserve device power and maintain core temperature.',
        debug: `OpenRouter ${response.status}: ${rawText.slice(0, 250)}`,
        steps: []
      });
    }

    const data = JSON.parse(rawText);
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return res.status(500).json({
        reply: 'Signal relay interrupted. Conserve device power and maintain core temperature.',
        debug: 'Empty OpenRouter content',
        steps: []
      });
    }

    let parsed;
    try {
      parsed = parseTriageJson(content);
    } catch {
      // Fallback if a free model replies in plain text instead of JSON
      parsed = { reply: content.trim(), steps: [] };
    }

    res.json({
      reply: parsed.reply,
      steps: parsed.steps
    });
  } catch (error) {
    console.error('AI Proxy Error:', error);
    res.status(500).json({
      reply: 'Signal relay interrupted. Conserve device power and maintain core temperature.',
      debug: error.message,
      steps: []
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log(`Aegis server live on port ${PORT}`));