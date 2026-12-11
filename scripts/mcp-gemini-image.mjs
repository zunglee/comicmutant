// Minimal MCP server (stdio, JSON-RPC 2.0) exposing one tool, generate_image, backed by Gemini.
// Registered in .mcp.json so a Claude session started in this repo can make or redo an image directly.
import { createInterface } from 'node:readline';
import { DEFAULT_MODEL, generate, save } from './gemini-image.mjs';

const TOOL = {
  name: 'generate_image',
  description:
    'Generate one original image with Gemini and save it as public/assets/ai/<out>.webp (+ -520.webp, PNG master in data/ai-masters). ' +
    'Prompts for ComicMutant characters live in content/image-prompts.json. Never prompt for the likeness, costume or logo of a copyrighted character.',
  inputSchema: {
    type: 'object',
    properties: {
      prompt: { type: 'string' },
      out: {
        type: 'string',
        description:
          'Path without extension under public/assets/ai/, e.g. public/assets/ai/sacred/ganesha',
      },
      aspect: {
        type: 'string',
        enum: ['1:1', '3:4', '4:3', '9:16', '16:9', '2:3', '3:2'],
        default: '3:4',
      },
      size: { type: 'string', enum: ['1K', '2K', '4K'], default: '2K' },
      model: { type: 'string', default: DEFAULT_MODEL },
    },
    required: ['prompt', 'out'],
  },
};
const send = (m) => process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', ...m })}\n`);
createInterface({ input: process.stdin }).on('line', async (line) => {
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    return;
  }
  const { id, method, params } = msg;
  if (method === 'initialize')
    return send({
      id,
      result: {
        protocolVersion: params?.protocolVersion || '2025-06-18',
        capabilities: { tools: {} },
        serverInfo: { name: 'gemini-image', version: '1.0.0' },
      },
    });
  if (method === 'tools/list') return send({ id, result: { tools: [TOOL] } });
  if (method === 'tools/call') {
    const a = params?.arguments || {};
    try {
      if (!String(a.out).startsWith('public/assets/ai/'))
        throw new Error('out must start with public/assets/ai/');
      const r = await generate(a.prompt, { model: a.model, aspect: a.aspect, size: a.size });
      const file = save(a.out, r.png);
      return send({ id, result: { content: [{ type: 'text', text: `saved ${file}` }] } });
    } catch (e) {
      return send({
        id,
        result: { isError: true, content: [{ type: 'text', text: String(e.message) }] },
      });
    }
  }
  if (id !== undefined) send({ id, error: { code: -32601, message: `unknown method ${method}` } });
});
