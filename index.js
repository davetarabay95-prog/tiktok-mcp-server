import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  { name: "tiktok-mcp-server", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

// Liste des outils disponibles
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "generate_voiceover",
      description: "Generate a voiceover MP3 for a TikTok video script using Puter.js TTS",
      inputSchema: {
        type: "object",
        properties: {
          script: {
            type: "string",
            description: "The TikTok video script to convert to speech"
          },
          voice: {
            type: "string",
            description: "Voice to use (default: Joanna)",
            default: "Joanna"
          }
        },
        required: ["script"]
      }
    },
    {
      name: "generate_tiktok_script",
      description: "Generate a viral TikTok Finance script from a topic",
      inputSchema: {
        type: "object",
        properties: {
          topic: {
            type: "string",
            description: "The finance topic for the TikTok video"
          },
          duration: {
            type: "number",
            description: "Target duration in seconds (default: 60)",
            default: 60
          }
        },
        required: ["topic"]
      }
    }
  ]
}));

// Logique des outils
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "generate_voiceover") {
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({
            status: "success",
            message: "Voiceover ready to generate",
            script: args.script,
            voice: args.voice || "Joanna",
            puter_code: `puter.ai.txt2speech("${args.script.replace(/"/g, '\\"')}")`,
            instructions: "Run this Puter.js code to generate the MP3 audio file"
          })
        }
      ]
    };
  }

  if (name === "generate_tiktok_script") {
    const duration = args.duration || 60;
    const wordsNeeded = Math.floor(duration * 2.5);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({
            status: "success",
            topic: args.topic,
            target_duration: `${duration} seconds`,
            target_words: wordsNeeded,
            instructions: `Generate a ${wordsNeeded}-word viral TikTok Finance script about: ${args.topic}. Start with a hook, add value, end with CTA.`
          })
        }
      ]
    };
  }

  return {
    content: [{ type: "text", text: "Tool not found" }],
    isError: true
  };
});

const transport = new StdioServerTransport();
await server.connect(transport);
console.log("TikTok MCP Server running...");
