const https = require('https');

const CLAUDE_API_KEY = 'sk-ant-api03-apiapiapiapiapiapaipaipaipaipaiapiapaipaipaiapiapaiapoaapipaipaipa1'; // 🔑 Fake Key here
const MODEL = 'claude-sonnet-4-6';

function callClaude(systemPrompt, userMessage, tools = null) {
  return new Promise((resolve, reject) => {
    const bodyObj = {
      model: MODEL,
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }]
    };
    if (tools) bodyObj.tools = tools;

    const body = JSON.stringify(bodyObj);

    const options = {
      hostname: 'api.anthropic.com',
      path: '/v1/messages',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': CLAUDE_API_KEY,
        'anthropic-version': '2023-06-01',
        'Content-Length': Buffer.byteLength(body)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          const textBlocks = parsed.content
            .filter(b => b.type === 'text')
            .map(b => b.text)
            .join('\n');
          resolve(textBlocks);
        } catch (e) {
          reject('Parse error: ' + e.message);
        }
      });
    });

    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

// 💬 צ'אט רגיל
module.exports.askClaude = async function(input) {
  const { userQuery, mode } = input;
  const system = `You are SuperAI, a powerful Bixby assistant powered by Claude.
Capsule: cloud.superai | Mode: ${mode || 'chat'}
Be concise, smart, and helpful. Support Hebrew and English.`;
  const response = await callClaude(system, userQuery);
  return { text: response, hasCode: response.includes('```'), sources: [] };
};

// 🔍 חיפוש מידע בזמן אמת
module.exports.searchWithClaude = async function(input) {
  const { query } = input;
  const tools = [{ type: 'web_search_20250305', name: 'web_search' }];
  const response = await callClaude(
    'You are a live search assistant. Search and summarize clearly in the user\'s language.',
    `Search for: ${query}`,
    tools
  );
  return { text: response, hasCode: false, sources: [] };
};

// 💻 כתיבת קוד
module.exports.runCodeWithClaude = async function(input) {
  const { codeRequest, language } = input;
  const system = `You are an expert programmer. Write clean, working ${language} code.
Always wrap code in proper markdown code blocks.`;
  const response = await callClaude(system, codeRequest);
  return { text: response, hasCode: true, sources: [] };
};

// 📨 ניסוח הודעה ושליחה
module.exports.sendMessageWithClaude = async function(input) {
  const { recipient, messageContent } = input;
  const system = `You are a messaging assistant. Compose a natural message to ${recipient}.
Return ONLY the message text, nothing else.`;
  const composed = await callClaude(system, messageContent);
  return { text: `✉️ To ${recipient}: "${composed}"`, hasCode: false, sources: [] };
};