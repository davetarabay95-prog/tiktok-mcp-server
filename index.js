import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'TikTok MCP Server running ✅' });
});

// MCP endpoint
app.post('/mcp', (req, res) => {
  const { method, params } = req.body;

  if (method === 'tools/list') {
    return res.json({
      tools: [
        {
          name: 'generate_tiktok_script',
          description: 'Generate a viral TikTok Finance script',
          inputSchema: {
            type: 'object',
            properties: {
              topic: { type: 'string', description: 'Finance topic' },
              duration: { type: 'number', description: 'Duration in seconds', default: 60 }
            },
            required: ['topic']
          }
        },
        {
          name: 'generate_voiceover',
          description: 'Generate voiceover instructions for a script',
          inputSchema: {
            type: 'object',
            properties: {
              script: { type: 'string', description: 'Script to convert to speech' },
              voice: { type: 'string', description: 'Voice name', default: 'Joanna' }
            },
            required: ['script']
          }
        }
      ]
    });
  }

  if (method === 'tools/call') {
    const { name, arguments: args } = params;

    if (name === 'generate_tiktok_script') {
      const words = Math.floor((args.duration || 60) * 2.5);
      return res.json({
        content: [{
          type: 'text',
          text: JSON.stringify({
            status: 'success',
            topic: args.topic,
            target_words: words,
            hook: `Nobody talks about how ${args.topic} can change your life...`,
            structure: ['Hook (0-5s)', 'Problem (5-20s)', 'Solution (20-45s)', 'CTA (45-60s)'],
            hashtags: ['#finance', '#money', '#investing', '#wealth', '#tiktok']
          })
        }]
      });
    }

    if (name === 'generate_voiceover') {
      return res.json({
        content: [{
          type: 'text',
          text: JSON.stringify({
            status: 'success',
            script: args.script,
            voice: args.voice || 'Joanna',
            puter_code: `puter.ai.txt2speech(\`${args.script}\`)`,
            instructions: 'Use this Puter.js code to generate free unlimited audio'
          })
        }]
      });
    }
  }

  res.status(404).json({ error: 'Method not found' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`TikTok MCP Server running on port ${PORT}`);
});
