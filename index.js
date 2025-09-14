require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Cerebras = require('@cerebras/cerebras_cloud_sdk').default; // Use .default for CommonJS compatibility

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(express.json());
app.use(cors({ origin: '*' })); // Allow frontend requests

// Initialize Cerebras client
const client = new Cerebras({ apiKey: process.env.CEREBRAS_API_KEY }); // No square brackets needed here

app.post('/generate_riddle', async (req, res) => {
  const { theme } = req.body;
  if (!theme) return res.status(400).json({ error: 'Theme is required' });

  try {
    const completion = await client.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `You are a clever riddle master. Generate exactly 4 short, themed riddles. For each: A fun riddle question, a subtle hint, and the answer. Format as a JSON array of objects: [{"riddle": "Riddle text?", "hint": "Hint text.", "answer": "Answer."}, ...]. Make them creative and tied to the theme: ${theme}. Keep each concise.`
        },
        { role: 'user', content: `Theme: ${theme}` }
      ],
      model: 'llama3.1-8b', // Fast inference model
      max_tokens: 400,
      temperature: 0.7,
    });

    const content = completion.choices[0].message.content;
    // Simple JSON parse (assume output is valid JSON; add error handling if needed)
    const riddles = JSON.parse(content);

    res.json({ riddles, generatedIn: 'Blazing fast with Cerebras!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate riddles' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});