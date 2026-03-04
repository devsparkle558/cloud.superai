# SuperAI: Bixby Capsule with Cloud API Integration

SuperAI is a powerful Bixby assistant powered by Claude AI with a secure cloud backend. This capsule enables users to ask questions, search information, generate code, compose messages, generate images and videos, and perform web searches using advanced AI capabilities.

## Features

### Core AI Capabilities
- **Chat with Claude**: Ask questions and have natural conversations
- **Code Generation**: Generate code in multiple programming languages
- **Information Search**: Search for and retrieve relevant information
- **Message Composition**: Compose professional or casual messages
- **Image Generation**: Generate images from text descriptions using AI
- **Video Generation**: Create videos from text prompts
- **Web Search**: Search the web for information and news

### Architecture
- **Bixby Capsule** - Voice and text interface for all AI features
- **Cloud Backend API** - Secure tRPC-based backend server with database
- **Claude AI Integration** - Powered by Claude AI for intelligent responses
- **User Authentication** - Manus OAuth for secure user management
- **Request Tracking** - All API requests and responses are logged for analytics

## Project Structure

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
│   │   ├── SendMessage.model.bxb       # Message composition action
│   │   ├── GenerateImage.model.bxb     # Image generation action
│   │   ├── GenerateVideo.model.bxb     # Video generation action
│   │   └── WebSearch.model.bxb         # Web search action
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

**ClaudeResponse** - A data structure representing Claude AI responses with `text` (AI-generated content), `hasCode` (boolean flag for code), and `sources` (reference sources).

**Actions**:
- **AskClaude** - Chat with Claude (accepts `userQuery` and optional `mode`)
- **SearchInfo** - Search for information (accepts `query`)
- **RunCode** - Generate code (accepts `codeRequest` and optional `language`)
- **SendMessage** - Compose messages (accepts `recipient` and `messageContent`)
- **GenerateImage** - Generate images (accepts `prompt`)
- **GenerateVideo** - Generate videos (accepts `prompt` and optional `duration`)
- **WebSearch** - Search the web (accepts `query`)

### Cloud API Client

The `resources/code/claudeAPI.js` file implements the cloud API client with functions:

- `askClaude(input)` - Chat with Claude
- `searchWithClaude(input)` - Search information
- `runCodeWithClaude(input)` - Generate code
- `sendMessageWithClaude(input)` - Compose messages
- `generateImageWithClaude(input)` - Generate images
- `generateVideoWithClaude(input)` - Generate videos
- `webSearchWithClaude(input)` - Search the web

## Cloud API Server

The backend server provides tRPC endpoints for all AI features:

| Endpoint | Purpose | Input |
|----------|---------|-------|
| `ai.chat` | Chat with Claude | `{ userQuery: string, mode?: string }` |
| `ai.search` | Search information | `{ query: string }` |
| `ai.generateCode` | Generate code | `{ request: string, language?: string }` |
| `ai.composeMessage` | Compose message | `{ recipient: string, messageContent: string }` |
| `ai.generateImage` | Generate image | `{ prompt: string }` |
| `ai.editImage` | Edit image | `{ originalImageUrl: string, editPrompt: string }` |
| `ai.webSearch` | Search web | `{ query: string }` |
| `ai.createConversation` | Create conversation | `{ title?: string, mode: string }` |
| `ai.getConversations` | Get conversations | None |
| `ai.getConversationMessages` | Get messages | `{ conversationId: number }` |
| `ai.getGeneratedContent` | Get generated content | `{ limit?: number }` |

## Setup & Installation

### Prerequisites
- Bixby Studio (for development)
- Node.js 18+ (for backend server)
- MySQL 8.0+ (for database)

### Bixby Capsule Setup

1. Clone the repository:
```bash
git clone https://github.com/devsparkle558/cloud.superai.git
cd cloud.superai
```

2. Open in Bixby Studio:
   - File → Open Project
   - Select the `cloud.superai` directory

3. Configure the API endpoint:
   - Update `resources/code/claudeAPI.js` with your backend API URL
   - Set `CLOUD_API_URL` environment variable

4. Test in Bixby Studio:
   - Build the capsule
   - Test with voice commands or text input

### Backend API Server Setup

1. Install dependencies:
```bash
cd superai_api_server
pnpm install
```

2. Configure environment variables:
   - `DATABASE_URL`: MySQL connection string
   - `JWT_SECRET`: Session signing secret
   - `VITE_APP_ID`: Manus OAuth app ID
   - `OAUTH_SERVER_URL`: OAuth server URL

3. Run migrations:
```bash
pnpm drizzle-kit generate
pnpm drizzle-kit migrate
```

4. Start the development server:
```bash
pnpm dev
```

5. Run tests:
```bash
pnpm test
```

## Configuration

### Bixby Capsule Configuration

Edit `capsule-info.bxb` to customize:
- `display-name`: Name shown to users
- `developer-name`: Your name/company
- `description`: Capsule description
- `search-keywords`: Keywords for discovery
- `icon-asset`: Capsule icon

### Backend Configuration

Edit `server/routers/ai.ts` to customize:
- AI model selection
- Response formatting
- Error handling
- Request validation

## Usage Examples

### Voice Commands (Bixby)

```
"Ask SuperAI what is machine learning"
"Generate code to calculate factorial"
"Search for latest AI news"
"Compose a professional email"
"Generate an image of a sunset"
"Create a video of a robot dancing"
"Search the web for web development tips"
```

### API Calls (Backend)

```typescript
// Chat with Claude
const response = await trpc.ai.chat.mutate({
  userQuery: "What is artificial intelligence?",
  mode: "chat"
});

// Generate code
const code = await trpc.ai.generateCode.mutate({
  request: "Write a function to sort an array",
  language: "javascript"
});

// Generate image
const image = await trpc.ai.generateImage.mutate({
  prompt: "A beautiful sunset over mountains"
});

// Web search
const results = await trpc.ai.webSearch.mutate({
  query: "latest developments in AI"
});
```

## Error Handling

All API endpoints include comprehensive error handling with validation errors, authentication errors, API errors, and database errors. Errors are returned with descriptive messages and proper HTTP status codes.

## Testing

The backend includes comprehensive test coverage:

```bash
# Run all tests
pnpm test

# Run specific test file
pnpm test server/routers/ai.test.ts
```

## Deployment

### Deploying the Bixby Capsule

1. Build the capsule in Bixby Studio
2. Submit to Bixby Marketplace
3. Configure marketplace settings in `capsule-info.bxb`

### Deploying the Backend Server

1. Build the project:
```bash
pnpm build
```

2. Start the production server:
```bash
pnpm start
```

3. Set production environment variables
4. Configure database connection
5. Update Bixby capsule with production API URL

## Security

### Authentication
- Manus OAuth for user authentication
- JWT tokens for session management
- Protected tRPC procedures for sensitive operations

### Data Protection
- All API requests require authentication
- Database encryption for sensitive data
- HTTPS for all API communication
- Input validation and sanitization

### API Security
- Rate limiting on API endpoints
- CORS configuration for Bixby capsule
- Request logging and monitoring

## Troubleshooting

### Bixby Capsule Issues

**Error: "Unrecognized key: endpoint"**
- Update action models to use `function` instead of `endpoint`
- Ensure runtime version is set to 2 or higher

**Error: "Unknown fragment ID"**
- Verify layout and view files exist
- Check file paths in model definitions

**Error: "Content is empty"**
- Ensure dialog templates have proper `content` blocks
- Verify template-macro-def structure

### Backend API Issues

**Error: "Database not available"**
- Check DATABASE_URL environment variable
- Verify MySQL connection
- Run migrations: `pnpm drizzle-kit migrate`

**Error: "API timeout"**
- Check network connectivity
- Verify API endpoint URL
- Check server logs for errors

**Error: "Authentication failed"**
- Verify JWT_SECRET is set
- Check OAuth configuration
- Verify user session cookie

## Recent Fixes (v0.1.0)

This version includes all fixes for Bixby marketplace compliance and API integration:

- ✅ Updated runtime-version to 2
- ✅ Fixed store-countries syntax to use `only`
- ✅ Fixed primitive type definitions
- ✅ Updated action models to use `function` instead of `endpoint`
- ✅ Fixed layout-macro to layout-macro-def
- ✅ Fixed view structure to result-view
- ✅ Fixed dialog to template-macro-def
- ✅ Added 7 unconstrained hints for marketplace compliance
- ✅ Integrated with Claude API proxy server
- ✅ Added image generation support
- ✅ Added video generation support
- ✅ Added web search support
- ✅ Comprehensive error handling and validation
- ✅ Full backend API with database integration
- ✅ Complete test coverage

## Contributing

To contribute to the SuperAI project:

1. Clone the repository
2. Create a feature branch
3. Make your changes and test thoroughly
4. Commit with clear messages
5. Push to your branch
6. Create a pull request for review

## License

This project is provided as-is for educational and commercial use.

## Support

For issues, questions, or suggestions, please open an issue on the GitHub repository.

## References

- [Bixby Developer Documentation](https://bixby.developer.samsung.com/)
- [Anthropic Claude API Documentation](https://docs.anthropic.com/)
- [Express.js Documentation](https://expressjs.com/)
- [Manus Platform Documentation](https://docs.manus.im/)
