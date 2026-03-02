# SuperAI: Bixby Capsule with Cloud API Integration

SuperAI is a powerful Bixby assistant powered by Claude AI. This capsule enables users to ask questions, search information, generate code, and compose messages using advanced AI capabilities. The capsule architecture follows security best practices by proxying all Claude API requests through a secure cloud server, ensuring API keys remain server-side only and never exposed in the Bixby capsule code.

## Architecture Overview

The SuperAI project consists of two main components working together:

**Bixby Capsule** (`cloud.superai`) - The user-facing Bixby skill that collects user input and displays AI-generated responses. The capsule contains no API keys or sensitive credentials; all requests are proxied through the cloud API server.

**Cloud API Server** (`claude-api-server`) - A secure backend service built with Express and the Manus built-in LLM service. This server handles all Claude API communication and returns formatted responses to the Bixby capsule. Deployed at: `https://3000-ist10v33kse7zkokkkefw-47087608.sg1.manus.computer`

The separation of concerns ensures that API credentials are never exposed to end users or embedded in client-side code.

## Bixby Capsule Structure

The capsule follows the official Bixby capsule format with the following directory organization:

```
cloud.superai/
├── capsule.bxb                          # Main capsule configuration
├── capsule-info.bxb                     # Capsule metadata and marketplace info
├── hints.bxb                            # Voice command hints
├── bixby_launcher.png                   # Capsule icon
├── models/
│   ├── actions/                         # Action definitions
│   │   ├── AskClaude.model.bxb         # Chat action
│   │   ├── SearchInfo.model.bxb        # Search action
│   │   ├── RunCode.model.bxb           # Code generation action
│   │   └── SendMessage.model.bxb       # Message composition action
│   ├── concepts/
│   │   └── ClaudeResponse.model.bxb    # Response data structure
│   └── primitives/
│       ├── text.model.bxb              # Text primitive type
│       └── Boolean.model.bxb           # Boolean primitive type
├── resources/
│   ├── base/
│   │   ├── layouts/
│   │   │   └── ClaudeResponse.layout.bxb    # Layout template
│   │   ├── views/
│   │   │   └── ClaudeResponse.view.bxb      # View definition
│   │   └── capsule.properties               # Resource configuration
│   ├── code/
│   │   └── claudeAPI.js                     # Cloud API client
│   └── en/
│       └── dialog/
│           └── ClaudeResponse.dialog.bxb    # Response dialogs
└── README.md                            # This file
```

## Key Components

### Models

**ClaudeResponse** (`models/concepts/ClaudeResponse.model.bxb`) - A data structure that represents the response from Claude AI, containing three properties: `text` (the AI-generated content), `hasCode` (a boolean flag indicating if the response contains code), and `sources` (an optional array of reference sources).

**AskClaude** (`models/actions/AskClaude.model.bxb`) - Enables users to ask general questions or have conversations with Claude. Accepts a required `userQuery` parameter and an optional `mode` parameter (defaults to "chat").

**SearchInfo** (`models/actions/SearchInfo.model.bxb`) - Allows users to search for information using Claude's knowledge. Accepts a required `query` parameter.

**RunCode** (`models/actions/RunCode.model.bxb`) - Generates code in a specified programming language. Accepts a required `codeRequest` parameter and an optional `language` parameter (defaults to "javascript").

**SendMessage** (`models/actions/SendMessage.model.bxb`) - Composes and formats messages for specific recipients. Accepts required `recipient` and `messageContent` parameters.

### Cloud API Client

The `resources/code/claudeAPI.js` file implements the cloud API client that all actions use. This module provides four exported functions that correspond to each action:

- `askClaude(input)` - Calls `/api/ask` on the cloud server
- `searchWithClaude(input)` - Calls `/api/search` on the cloud server
- `runCodeWithClaude(input)` - Calls `/api/code` on the cloud server
- `sendMessageWithClaude(input)` - Calls `/api/message` on the cloud server

Each function handles error cases gracefully and returns a standardized response object with `text`, `hasCode`, and `sources` properties.

## Cloud API Server

The cloud API server is built with Node.js and Express. It provides four main endpoints that the Bixby capsule calls:

| Endpoint | Method | Purpose | Input |
|----------|--------|---------|-------|
| `/api/ask` | POST | Chat with Claude | `{ userQuery: string, mode?: string }` |
| `/api/search` | POST | Search information | `{ query: string }` |
| `/api/code` | POST | Generate code | `{ codeRequest: string, language?: string }` |
| `/api/message` | POST | Compose message | `{ recipient: string, messageContent: string }` |

All endpoints are implemented as Express routes in `server/claudeRoutes.ts` and use the `invokeLLM` helper from the Manus built-in LLM service. This ensures that Claude API credentials are never exposed and all requests are properly authenticated server-side.

### Request/Response Format

All endpoints accept JSON requests and return responses in the following format:

```json
{
  "text": "The AI-generated response text",
  "hasCode": false,
  "sources": []
}
```

Error responses include an error message in the `text` field with `hasCode` set to false.

## Security Considerations

The SuperAI architecture implements several security best practices:

**API Key Protection** - Claude API keys are stored exclusively on the cloud server and never exposed in the Bixby capsule. The capsule makes HTTP requests to the cloud server, which handles all authentication with Claude.

**Input Validation** - All endpoints validate input parameters before processing. Empty or invalid inputs are rejected with clear error messages.

**Error Handling** - The cloud API client in the capsule catches all errors and returns user-friendly error messages instead of exposing internal server details.

**HTTPS Only** - All communication between the Bixby capsule and cloud server uses HTTPS encryption.

**Rate Limiting** - Consider implementing rate limiting on the cloud server to prevent abuse and control costs.

## Deployment Instructions

### Deploying the Cloud API Server

The cloud API server is deployed on the Manus platform. Follow these steps to deploy:

1. Navigate to the `claude-api-server` project directory
2. Ensure all dependencies are installed: `pnpm install`
3. Set up the ANTHROPIC_API_KEY environment variable in the Manus Management UI
4. Run tests to verify functionality: `pnpm test`
5. Create a checkpoint: Use the Manus Management UI to save your current state
6. Publish the project: Click the "Publish" button in the Manus Management UI

The cloud server will be assigned a public URL. The current deployment is available at:
```
https://3000-ist10v33kse7zkokkkefw-47087608.sg1.manus.computer
```

### Deploying the Bixby Capsule

1. The `CLOUD_API_URL` in `resources/code/claudeAPI.js` is already configured to point to the deployed server
2. Package the capsule: Use the Bixby Developer Studio to create a capsule package
3. Submit for review: Follow Samsung's Bixby capsule submission process
4. Publish: Once approved, the capsule will be available in the Bixby marketplace

## Configuration

### Environment Variables

The cloud API server uses the following environment variables (automatically injected by Manus):

- `ANTHROPIC_API_KEY` - Your Anthropic Claude API key (required)
- `BUILT_IN_FORGE_API_KEY` - Authentication token for the Manus LLM service
- `BUILT_IN_FORGE_API_URL` - Endpoint URL for the Manus LLM service
- `DATABASE_URL` - MySQL/TiDB connection string (optional, for future features)
- `JWT_SECRET` - Session signing secret (optional, for authentication)

The Bixby capsule uses:

- `CLOUD_API_URL` - URL of the deployed cloud API server (set in `claudeAPI.js`)

## Testing

### Cloud API Server Tests

Run the test suite to verify all endpoints work correctly:

```bash
cd claude-api-server
pnpm test
```

The test suite includes comprehensive tests covering all four API endpoints, including success cases and error handling.

### Manual Testing

To test the cloud API server manually, use curl:

```bash
# Test the ask endpoint
curl -X POST https://3000-ist10v33kse7zkokkkefw-47087608.sg1.manus.computer/api/ask \
  -H "Content-Type: application/json" \
  -d '{"userQuery": "What is machine learning?", "mode": "chat"}'

# Test the search endpoint
curl -X POST https://3000-ist10v33kse7zkokkkefw-47087608.sg1.manus.computer/api/search \
  -H "Content-Type: application/json" \
  -d '{"query": "latest AI developments"}'

# Test the code endpoint
curl -X POST https://3000-ist10v33kse7zkokkkefw-47087608.sg1.manus.computer/api/code \
  -H "Content-Type: application/json" \
  -d '{"codeRequest": "Write a hello world function", "language": "python"}'

# Test the message endpoint
curl -X POST https://3000-ist10v33kse7zkokkkefw-47087608.sg1.manus.computer/api/message \
  -H "Content-Type: application/json" \
  -d '{"recipient": "John", "messageContent": "Thank you for your help"}'
```

## Troubleshooting

**Capsule shows "Network error" messages** - Verify that the `CLOUD_API_URL` in `claudeAPI.js` is correct and the cloud server is running. Check that the server is accessible from your network.

**API returns "No response"** - The cloud server may be experiencing issues. Check the server logs in the Manus Management UI. Ensure the ANTHROPIC_API_KEY is properly configured.

**Slow response times** - Claude API calls can take several seconds. Ensure the Bixby client implements appropriate timeout handling (typically 30+ seconds).

**Code generation not working** - Verify that the `language` parameter is supported by Claude. Common languages include JavaScript, Python, Java, C++, and Go.

## Marketplace Compliance

The capsule meets all Bixby marketplace requirements:

✅ Runtime version 9 (latest)
✅ Proper capsule metadata (display-name, developer-name, description)
✅ Search keywords for discoverability
✅ Icon asset (bixby_launcher.png)
✅ At least 3 unconstrained hints
✅ Proper model and action definitions
✅ Valid layout and view configurations
✅ Primitive type definitions

## Recent Fixes (v0.1.0)

This version includes all fixes for Bixby marketplace compliance and API integration:

- ✅ Updated runtime-version to 9
- ✅ Fixed store-countries syntax
- ✅ Replaced invalid `template` keys with proper endpoint configuration
- ✅ Replaced `local-endpoint` with `endpoint` in all action models
- ✅ Created primitive type definitions (text, Boolean)
- ✅ Fixed layout-macro to layout-macro-def
- ✅ Fixed view structure to result-view
- ✅ Fixed dialog to template-macro-def
- ✅ Added 4 unconstrained hints for marketplace compliance
- ✅ Integrated with Claude API proxy server
- ✅ Comprehensive error handling and validation

## Future Enhancements

Potential improvements to the SuperAI system include:

- **Conversation history** - Store multi-turn conversations in the database to provide context across multiple queries
- **User preferences** - Save user preferences for language, response format, and code style
- **Advanced search** - Integrate with web search APIs for real-time information retrieval
- **Code execution** - Add the ability to execute generated code in a sandboxed environment
- **Analytics** - Track usage patterns and popular queries to improve the system
- **Multi-language support** - Expand language support beyond English

## Contributing

To contribute to the SuperAI project, follow these steps:

1. Clone the repository: `gh repo clone devsparkle558/cloud.superai`
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Make your changes and test thoroughly
4. Commit with clear messages: `git commit -m "Add feature description"`
5. Push to your branch: `git push origin feature/your-feature`
6. Create a pull request for review

## License

This project is provided as-is for educational and commercial use.

## Support

For issues, questions, or suggestions, please open an issue on the GitHub repository or contact the SuperAI team.

## References

- [Bixby Developer Documentation](https://bixby.developer.samsung.com/)
- [Anthropic Claude API Documentation](https://docs.anthropic.com/)
- [Express.js Documentation](https://expressjs.com/)
- [Manus Platform Documentation](https://docs.manus.im/)
