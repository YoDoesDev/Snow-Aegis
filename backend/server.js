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

app.post('/api/triage', async (req, res) => {
  try {
    const { userMessage, scenario } = req.body;

    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({
        reply: 'Signal relay interrupted. Conserve device power and maintain core temperature.',
        debug: 'Missing OPENROUTER_API_KEY on server',
        steps: []
      });
    }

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
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: `You are Snow Aegis, a winter emergency triage assistant. Current scenario: ${scenario}.
Respond strictly in valid JSON with two keys:
1. "reply": A short, calm, direct response to the user.
2. "steps": An array of objects (if new checklist actions are needed), each with "text" (string) and "urgent" (boolean). Return [] if no new steps are needed.`
          },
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
        debug: `Empty OpenRouter content: ${rawText.slice(0, 250)}`,
        steps: []
      });
    }

    // Strip markdown code fences if a free model wraps JSON in ```json ... ```
    const cleaned = content.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    const parsed = JSON.parse(cleaned);

    res.json({
      reply: parsed.reply || 'Message received.',
      steps: Array.isArray(parsed.steps) ? parsed.steps : []
    });
  } catch (error) {
    console.error('AI Proxy Error:', error);
    res.status(500).json({
      reply: 'Signal relay interrupted. Conserve device power and maintain core temperature.',
      debug: `Server catch: ${error.message}`,
      steps: []
    });
  }
});

// Optional catch-all for client routes if needed, placed AFTER /api routes
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log(`Aegis server live on port ${PORT}`));
