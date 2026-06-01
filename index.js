import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// Tell Claude no auth required
app.get('/.well-known/oauth-protected-resource', (req, res) => {
  res.json({
    resource: 'https://tiktok-mcp-server-c7e8.onrender.com',
    authorization_servers: []
  });
});

// OAuth metadata endpoint
app.get('/.well-known/oauth-authorization-server', (req, res) => {
  res.json({
    issuer: 'https://tiktok-mcp-server-c7e8.onrender.com',
    authorization_endpoint: 'https://tiktok-mcp-server-c7e8.onrender.com/auth',
    token_endpoint: 'https://tiktok-mcp-server-c7e8.onrender.com/token',
    response_types_supported: ['code'],
    grant_types_supported: ['authorization_code']
  });
});

// Auth endpoint
app.get('/auth', (req, res) => {
  const { redirect_uri, state } = req.query;
  res.redirect(`${redirect_uri}?code=tiktok-mcp-code&state=${state}`);
});

// Token endpoint
app.post('/token', (req, res) => {
  res.json({
    access_token: 'tiktok-mcp-token',
    token_type: 'Bearer',
    expires_in: 86400
  });
});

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
            instructions: 'Use Puter.js to generate free unlimited audio'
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
