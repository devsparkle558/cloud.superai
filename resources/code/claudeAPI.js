/**
 * SuperAI Cloud API Client for Bixby
 * 
 * This module proxies all Claude API requests to the secure cloud API server.
 * API keys are stored server-side only - never exposed in the Bixby capsule.
 * 
 * Endpoints:
 * - POST /api/ask - Chat queries
 * - POST /api/search - Information search
 * - POST /api/code - Code generation
 * - POST /api/message - Message composition
 */

const https = require('https');
const http = require('http');

// Cloud API server endpoint - set to your deployed Manus server
// Default to localhost for development, override with CLOUD_API_URL environment variable
const CLOUD_API_URL = process.env.CLOUD_API_URL || 'http://localhost:3000';

/**
 * Make a request to the cloud API server
 * @param {string} endpoint - API endpoint path (e.g., '/api/ask')
 * @param {object} payload - Request payload
 * @returns {Promise<object>} - API response
 */
function callCloudAPI(endpoint, payload) {
  return new Promise((resolve, reject) => {
    const url = new URL(CLOUD_API_URL + endpoint);
    const isHttps = url.protocol === 'https:';
    const client = isHttps ? https : http;
    
    const body = JSON.stringify(payload);

    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
        'User-Agent': 'Bixby-SuperAI/0.1.0'
      }
    };

    const req = client.request(options, (res) => {
      let data = '';
      
      res.on('data', chunk => data += chunk);
      
      res.on('end', () => {
        try {
          if (res.statusCode >= 400) {
            reject(new Error(`API Error: ${res.statusCode} - ${data}`));
            return;
          }
          
          const parsed = JSON.parse(data);
          resolve(parsed);
        } catch (e) {
          reject(new Error('Failed to parse API response: ' + e.message));
        }
      });
    });

    req.on('error', (error) => {
      reject(new Error('Network error: ' + error.message));
    });

    req.write(body);
    req.end();
  });
}

/**
 * Chat with Claude
 * @param {object} input - { userQuery: string, mode?: string }
 * @returns {Promise<object>} - { text, hasCode, sources }
 */
module.exports.askClaude = async function(input) {
  try {
    const { userQuery, mode } = input;
    
    if (!userQuery) {
      throw new Error('User query is required');
    }

    const response = await callCloudAPI('/api/ask', {
      userQuery,
      mode: mode || 'chat'
    });

    return {
      text: response.text || 'No response',
      hasCode: response.hasCode || false,
      sources: response.sources || []
    };
  } catch (error) {
    console.error('askClaude error:', error.message);
    return {
      text: `Error: ${error.message}`,
      hasCode: false,
      sources: []
    };
  }
};

/**
 * Search for information
 * @param {object} input - { query: string }
 * @returns {Promise<object>} - { text, hasCode, sources }
 */
module.exports.searchWithClaude = async function(input) {
  try {
    const { query } = input;
    
    if (!query) {
      throw new Error('Search query is required');
    }

    const response = await callCloudAPI('/api/search', {
      query
    });

    return {
      text: response.text || 'No results found',
      hasCode: false,
      sources: response.sources || []
    };
  } catch (error) {
    console.error('searchWithClaude error:', error.message);
    return {
      text: `Search error: ${error.message}`,
      hasCode: false,
      sources: []
    };
  }
};

/**
 * Generate code
 * @param {object} input - { codeRequest: string, language?: string }
 * @returns {Promise<object>} - { text, hasCode, sources }
 */
module.exports.runCodeWithClaude = async function(input) {
  try {
    const { codeRequest, language } = input;
    
    if (!codeRequest) {
      throw new Error('Code request is required');
    }

    const response = await callCloudAPI('/api/code', {
      codeRequest,
      language: language || 'javascript'
    });

    return {
      text: response.text || 'No code generated',
      hasCode: true,
      sources: response.sources || []
    };
  } catch (error) {
    console.error('runCodeWithClaude error:', error.message);
    return {
      text: `Code generation error: ${error.message}`,
      hasCode: false,
      sources: []
    };
  }
};

/**
 * Compose and send a message
 * @param {object} input - { recipient: string, messageContent: string }
 * @returns {Promise<object>} - { text, hasCode, sources }
 */
module.exports.sendMessageWithClaude = async function(input) {
  try {
    const { recipient, messageContent } = input;
    
    if (!recipient || !messageContent) {
      throw new Error('Recipient and message content are required');
    }

    const response = await callCloudAPI('/api/message', {
      recipient,
      messageContent
    });

    return {
      text: response.text || `Message to ${recipient} sent`,
      hasCode: false,
      sources: response.sources || []
    };
  } catch (error) {
    console.error('sendMessageWithClaude error:', error.message);
    return {
      text: `Message error: ${error.message}`,
      hasCode: false,
      sources: []
    };
  }
};

/**
 * Generate an image
 * @param {object} input - { prompt: string }
 * @returns {Promise<object>} - { text, hasCode, sources }
 */
module.exports.generateImageWithClaude = async function(input) {
  try {
    const { prompt } = input;
    
    if (!prompt) {
      throw new Error('Image prompt is required');
    }

    const response = await callCloudAPI('/api/image', {
      prompt
    });

    return {
      text: response.url || 'Image generated successfully',
      hasCode: false,
      sources: response.sources || []
    };
  } catch (error) {
    console.error('generateImageWithClaude error:', error.message);
    return {
      text: `Image generation error: ${error.message}`,
      hasCode: false,
      sources: []
    };
  }
};

/**
 * Generate a video
 * @param {object} input - { prompt: string, duration?: string }
 * @returns {Promise<object>} - { text, hasCode, sources }
 */
module.exports.generateVideoWithClaude = async function(input) {
  try {
    const { prompt, duration } = input;
    
    if (!prompt) {
      throw new Error('Video prompt is required');
    }

    const response = await callCloudAPI('/api/video', {
      prompt,
      duration: duration || '10s'
    });

    return {
      text: response.url || 'Video generated successfully',
      hasCode: false,
      sources: response.sources || []
    };
  } catch (error) {
    console.error('generateVideoWithClaude error:', error.message);
    return {
      text: `Video generation error: ${error.message}`,
      hasCode: false,
      sources: []
    };
  }
};

/**
 * Perform a web search
 * @param {object} input - { query: string }
 * @returns {Promise<object>} - { text, hasCode, sources }
 */
module.exports.webSearchWithClaude = async function(input) {
  try {
    const { query } = input;
    
    if (!query) {
      throw new Error('Search query is required');
    }

    const response = await callCloudAPI('/api/websearch', {
      query
    });

    return {
      text: response.text || 'No search results found',
      hasCode: false,
      sources: response.sources || []
    };
  } catch (error) {
    console.error('webSearchWithClaude error:', error.message);
    return {
      text: `Web search error: ${error.message}`,
      hasCode: false,
      sources: []
    };
  }
};
