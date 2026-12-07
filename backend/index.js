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

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER__KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://snow-aegis.onrender.com', // Optional: identifies your app to OpenRouter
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

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    if (!content) {
      throw new Error('Invalid response structure from OpenRouter');
    }

    res.json(JSON.parse(content));
  } catch (error) {
    console.error('AI Proxy Error:', error);
    res.status(500).json({
      reply: 'Signal relay interrupted. Conserve device power and maintain core temperature.',
      steps: []
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log(`Aegis server live on port ${PORT}`));