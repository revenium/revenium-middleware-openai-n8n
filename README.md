# Revenium OpenAI AI Agent for n8n

[![npm version](https://img.shields.io/npm/v/n8n-nodes-revenium.svg)](https://www.npmjs.com/package/n8n-nodes-revenium)
[![Node.js](https://img.shields.io/badge/Node.js-22%2B-green)](https://nodejs.org/)
[![n8n](https://img.shields.io/badge/n8n-community%20node-orange)](https://n8n.io)
[![Documentation](https://img.shields.io/badge/docs-revenium.io-blue)](https://docs.revenium.io)
[![Website](https://img.shields.io/badge/website-revenium.ai-blue)](https://www.revenium.ai)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**Drop-in replacement for n8n AI Agent with automatic Revenium usage tracking for OpenAI models**

A drop-in replacement for the standard n8n AI Agent with all the same capabilities, plus automatic AI cost tracking powered by [Revenium](https://www.revenium.ai). Track costs by customer, agent, or task. Enable usage-based billing and spending alerts to ensure you're never surprised by unexpected AI costs.

## Overview

This custom node provides seamless integration between OpenAI's ChatCompletion API and Revenium's AI cost tracking & alerting platform. Track AI costs in n8n by customer, agent, task, and more. Extend cost-tracking into usage-based billing with automatic Stripe integration.

## Features

- **OpenAI ChatCompletion Integration**: Full support for GPT-4o, GPT-4o Mini, GPT-4 Turbo, GPT-4, and GPT-3.5 Turbo models
- **Automatic Revenium Tracking**: Fire-and-forget usage tracking with Revenium
- **Token Usage Monitoring**: Tracks input tokens, output tokens, reasoning tokens, cache read and cache write tokens, and audio tokens
- **Cost & Performance Metrics**: Monitors request duration, time to first token, and response times
- **Streaming Support**: Once a streamed reply has started, the Revenium OpenAI Chat Model node sets no limit of its own on how long it takes. For streamed replies its Timeout option covers only the wait for each attempt to start. Apart from the calls listed here, a streamed reply that is read to its end sends one usage record with the output, total, reasoning, cache read, audio and prediction token counts OpenAI reports. The input and cache write counts follow [Prompt Cache Tokens](#prompt-cache-tokens). The stop reason follows the [Stop Reason Mapping](#stop-reason-mapping). No record is sent when OpenAI reports no usage. A reply that fails, or that the caller stops or aborts early, may also leave no record. These streamed calls are not tracked yet:
  - `streamEvents` without `version` set to `v1` or `v2`, and `streamV2`
  - calls such as `invoke` with a callback handler that sets `lc_prefer_chat_model_stream_events`
- **Transparent Workflow Integration**: Returns OpenAI responses immediately while tracking usage asynchronously

## Architecture

```
src/
  constants/          Timeouts, limits, stop reason mappings, circuit breaker config
  services/
    openai/           OpenAIService - model loading, validation, formatting
    revenium/         ReveniumService - usage tracking, payload building, API calls
  types/              TypeScript interfaces for API, OpenAI, n8n, tool metering
  utils/
    batching/         Request batching with circuit breaker pattern
    error-handling/   ReveniumError, sanitization, safe stringify
    validation/       API key, URL, model, parameter, and type guard validators
    logger.ts         Leveled logger (debug/info/warning/error/critical)
    prompt-extraction.ts  Prompt capture and sanitization
    summary-printer.ts    Human-readable and JSON usage summaries
    url-builder.ts        Revenium API URL normalization

nodes/
  ReveniumOpenAIChatModel/   Chat model node (extends ChatOpenAI)
  ReveniumAIAgent/           AI Agent node with memory and tool support

credentials/
  ReveniumOpenAI.credentials.ts   n8n credential type definition

tests/
  error-handling.test.ts              Error utilities (21 tests)
  validation.test.ts                  Validators and type guards (50 tests)
  utils.test.ts                       Stop reasons, timestamps, headers (13 tests)
  tool-tracker.test.ts                Tool metering and reporting (23 tests)
  tool-context.test.ts                AsyncLocalStorage context (15 tests)
  circuit-breaker.test.ts             Batch retry and circuit breaker (9 tests)
  subscriber-metadata.test.ts         Subscriber fields in logTokenUsage (3 tests)
  summary-printer.test.ts             Usage summary formatting (15 tests)
  url-builder.test.ts                 URL normalization (10 tests)
  usage-record.test.ts                Usage record sent by the chat model node (218 tests)
  log-output.test.ts                  Log lines and response bodies (104 tests)
  hidden-key-parts.test.ts            Test output shows no part of a test key (32 tests)
  publish-workflow.test.ts            Publish workflow and public export (24 tests)
  fixtures/                           Test keys, and the plugin that hides them in the output
  integration/
    setup.ts                          Shared mocks and test utilities
    revenium-openai-chat-model.integration.test.ts   (9 tests)
    revenium-ai-agent.integration.test.ts            (9 tests)
    end-to-end-workflow.integration.test.ts          (5 tests)
```

## Quick Start

### Installation

For detailed instructions, see the [official n8n community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/).

#### Method 1: [GUI Installation](https://docs.n8n.io/integrations/community-nodes/installation/gui-install/) (Recommended)

1. Go to **Settings** > **Community Nodes**
2. Select **Install**
3. Enter the npm package name: `n8n-nodes-revenium`
4. Agree to the risks of installing unverified community nodes
5. Select **Install**
6. Search for "Revenium" in the node panel

#### Method 2: Manual Installation

```bash
cd ~/.n8n/custom
npm install n8n-nodes-revenium
# Restart n8n
```

See [manual installation guide](https://docs.n8n.io/integrations/community-nodes/installation/manual-install/) for details.

#### Method 3: Docker Deployment

```dockerfile
FROM n8nio/n8n:latest
USER root
RUN npm install -g n8n-nodes-revenium
USER node
```

**Note**: Community node installation from npm is only available on self-hosted n8n instances.

### Verify Installation

After installation, verify the nodes are available:

1. **Restart n8n** (if not done automatically)
2. **Open n8n** in your browser
3. **Search for "Revenium"** in the node panel
4. **You should see**:
   - **Revenium AI Agent** (drop-in replacement for n8n AI Agent)
   - **Revenium OpenAI Chat Model** (with automatic usage tracking)

## Configuration

### Credentials Setup

#### Required Credentials

1. **OpenAI API Key**:
   - Get from [OpenAI Platform](https://platform.openai.com/api-keys)
   - Ensure it has access to the models you want to use

2. **Revenium API Key**:
   - Sign up at [Revenium](https://www.revenium.ai) for AI cost tracking
   - Get your API key from the Revenium dashboard
   - Free tier available for getting started

#### Setting Up Credentials in n8n

1. **Go to**: n8n > Credentials > Add Credential
2. **Search for**: "Revenium OpenAI"
3. **Enter**:
   - **OpenAI API Key**: Your OpenAI key
   - **OpenAI Base URL**: Leave default (`https://api.openai.com/v1`) unless using Azure OpenAI or custom endpoint
   - **Revenium API Key**: Your Revenium key
   - **Revenium Metering Base URL**: Leave default (`https://api.revenium.ai`) unless using a custom instance
   - **Print Summary**: Optional - `human` for readable output, `json` for structured output
   - **Team ID**: Optional - enables cost retrieval in usage summaries

### Node Parameters

The Revenium OpenAI AI Agent is a drop-in replacement for the standard n8n AI Agent. It has the same parameters and functionality, with the addition of Revenium credentials to enable metadata tracking for all AI operations.

## Usage

### Quick Setup for Chat Conversations

1. **Add a Chat Trigger**: Search for "When chat message received" and add it to your workflow
2. **Add Revenium AI Agent**: Search for "Revenium AI Agent" and connect it to the Chat Trigger
3. **Add Revenium OpenAI Chat Model**: Connect it to the "Chat Model*" input on the AI Agent
4. **Configure credentials**: Set up your OpenAI and Revenium API keys in the Chat Model
5. **Activate workflow**: Your AI Agent is now ready for chat conversations

### What You Get

- **Automatic chat handling**: Users send messages, AI responds intelligently
- **Transparent Revenium tracking**: All OpenAI usage automatically tracked in background
- **Memory support**: Add a Memory node to maintain conversation history
- **Tool integration**: Connect Tools for enhanced AI capabilities (Calculator, Wikipedia, etc.)
- **Detailed token tracking**: Input, output, reasoning, cache read, cache write, and audio token metrics

### Workflow Structure

```
When chat message received > Revenium AI Agent > [Response to user]
                                   |
                          Revenium OpenAI Chat Model
                                   |
                               [Memory] (optional)
                                   |
                                [Tools] (optional)
```

## Output

The Revenium AI Agent returns:

```json
{
  "response": "The AI response content",
  "message": "The AI response content",
  "full_response": {},
  "tool_calls": [],
  "revenium_tracking": "Chat model automatically tracked via Revenium OpenAI Chat Model",
  "conversation_saved": true,
  "tools_executed": 0
}
```

### Revenium Tracking Payload

A usage record sent to Revenium holds fields such as these (example values):

```json
{
  "provider": "OpenAI",
  "middlewareSource": "n8n",
  "model": "gpt-4o",
  "operationType": "CHAT",
  "costType": "AI",
  "stopReason": "END",
  "inputTokenCount": 25,
  "outputTokenCount": 15,
  "totalTokenCount": 40,
  "retryNumber": 0,
  "reasoningTokenCount": 0,
  "cacheCreationTokenCount": 0,
  "cacheReadTokenCount": 0,
  "audioInputTokens": 0,
  "audioOutputTokens": 0,
  "acceptedPredictionTokens": 0,
  "rejectedPredictionTokens": 0,
  "requestDuration": 1500,
  "timeToFirstToken": 200,
  "isStreamed": false,
  "subscriber": {
    "id": "customer-123",
    "email": "customer@example.com"
  }
}
```

### Try Number

OpenAI may be asked more than once for one answer. For answers that are not streamed, `retryNumber` says which try a usage record belongs to: 0 for the first try of a call, then 1, 2 and so on. A try that failed and left no record still counts, so a number can be missing. Counting starts again at 0 each time the model is called, also when n8n runs the node again. Usage records of streamed answers hold no `retryNumber`, even when OpenAI was asked more than once.

### Prompt Cache Tokens

`cacheCreationTokenCount` holds OpenAI's cache write count, or 0 when the node finds no valid one. That count is taken out of `inputTokenCount`, unless it is larger. `cacheReadTokenCount` holds the cache read count the node finds. Cache reads are not taken out of `inputTokenCount`. Neither count changes `totalTokenCount`. The node has no setting for OpenAI's 12-hour cache lifetime. When OpenAI's Responses API reports a valid 12-hour part beside a cache write, the usage record holds it as `cacheCreation12hTokenCount`. Valid means a whole number from 0 up to `cacheCreationTokenCount`, which still holds the whole write.

### Stop Reason Mapping

For usage records of Chat Completions answers:

| OpenAI Finish Reason                       | Revenium Stop Reason |
|--------------------------------------------|----------------------|
| `stop`                                     | `END`                |
| `length`                                   | `TOKEN_LIMIT`        |
| `content_filter`                           | `ERROR`              |
| `tool_calls`, `function_call`              | `END_SEQUENCE`       |
| Any other reason OpenAI documents, or none | `END`                |

Usage records of Responses API answers hold `TOKEN_LIMIT` when the output token limit cut the answer off, `ERROR` when a content filter stopped it, `END_SEQUENCE` when a completed answer asks for a function or custom tool, and `END` otherwise. Revenium counts `ERROR` as a failed call.

## Tool Metering

Track execution of custom tools and external API calls with automatic timing, error handling, and metadata collection.

### Quick Example

```typescript
import { meterTool, setToolContext } from "n8n-nodes-revenium";

setToolContext({
  agent: "my-agent",
  traceId: "session-123"
});

const result = await meterTool("weather-api", async () => {
  return await fetch("https://api.example.com/weather");
}, {
  operation: "get_forecast",
  outputFields: ["temperature", "humidity"]
});
```

### Functions

**meterTool(toolId, fn, metadata?)**
- Wraps a function with automatic metering
- Captures duration, success/failure, and errors
- Returns function result unchanged
- Sends events to Revenium with `middlewareSource: "revenium-openai-n8n"`

**reportToolCall(toolId, report)**
- Manually report a tool call that was already executed
- Useful when wrapping isn't possible

**Context Management**
- `setToolContext(ctx)` - Set context for all subsequent tool calls
- `getToolContext()` - Get current context
- `clearToolContext()` - Clear context
- `runWithToolContext(ctx, fn)` - Run function with scoped context

### Metadata Options

| Field | Description |
|-------|-------------|
| `operation` | Tool operation name (e.g., "search", "scrape") |
| `outputFields` | Array of field names to auto-extract from result |
| `usageMetadata` | Custom metrics (e.g., tokens, results count) |
| `agent` | Agent identifier |
| `traceId` | Trace/session identifier |
| `organizationName` | Organization for billing |
| `productName` | Product for billing |
| `subscriberCredential` | Subscriber credential value |
| `workflowId` | n8n workflow identifier |

## Testing

The project includes a comprehensive test suite with 560 tests across 16 test files.

Tests take their API keys from `tests/fixtures/leaked-key-parts.ts`. Both Vitest configurations hide those keys in test results, errors and console lines. Output written straight to stdout or stderr, `emitWarning`, annotations and runs with `--disable-console-intercept` are not filtered. A new test key belongs in that file.

### Running Tests

```bash
# All tests
npm run test

# Unit tests only
npm run test:unit

# Integration tests only
npm run test:integration

# All (unit + integration)
npm run test:all

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

### Test Structure

| Suite | Tests | Description |
|-------|-------|-------------|
| `error-handling` | 21 | Error creation, message extraction, sanitization |
| `validation` | 50 | API keys, URLs, models, parameters, type guards |
| `utils` | 13 | Stop reasons, timestamps, correlation IDs, headers |
| `tool-tracker` | 23 | Sync/async metering, error capture, metadata, output fields |
| `tool-context` | 15 | AsyncLocalStorage context management, scoping, nesting |
| `circuit-breaker` | 9 | Batch retry, circuit breaker states, payload structure |
| `subscriber-metadata` | 3 | Subscriber fields in `logTokenUsage` |
| `summary-printer` | 15 | Human/JSON formatting, metrics fetching, cost display |
| `url-builder` | 10 | URL normalization for /meter/v2 endpoints |
| `usage-record` | 218 | Usage record sent by the chat model node |
| `log-output` | 104 | What the log lines show, and reading of response bodies |
| `hidden-key-parts` | 32 | Failing tests, errors and logs print no part of a test key |
| `publish-workflow` | 24 | Publish workflow steps and the export to the public repository |
| **Integration** | **23** | **End-to-end workflows, credential validation** |

## Development

### Prerequisites

- Node.js >= 22
- npm

### Setup

```bash
npm install
npm run build
```

### Scripts

| Command | Description |
|---------|-------------|
| `npm run build` | Compile TypeScript and build icons |
| `npm run dev` | Watch mode for development |
| `npm run lint` | Run ESLint |
| `npm run lintfix` | Auto-fix ESLint issues |
| `npm run format` | Format with Prettier |
| `npm run test` | Run all tests |
| `npm run test:all` | Run unit + integration tests |

## Troubleshooting

### Node Not Appearing in n8n

1. **Restart n8n** after installation
2. **Hard refresh your browser** (Ctrl+Shift+R / Cmd+Shift+R)
3. **Check installation**: In n8n > Settings > Community Nodes
4. **Verify package**: `npm list n8n-nodes-revenium` in your n8n directory

### OpenAI API Errors

- Verify your OpenAI API key is valid and has sufficient credits
- Check the model name matches OpenAI's available models
- Ensure your API key has access to the selected model

### Revenium Tracking Issues

- **Verify credentials**: Check your Revenium API key is correct
- **Check connectivity**: Ensure n8n can reach `https://api.revenium.ai`
- **Review logs**: Check n8n logs for Revenium API error messages
- **Test separately**: Verify your Revenium API key works outside n8n
- **Note**: Tracking failures are non-blocking and will not affect your AI responses
- **Malformed keys**: A key is malformed when it holds a space, a line break or another character that is not visible ASCII inside it. With a malformed Revenium key the workflow runs as usual, no usage is recorded and a warning in the log says so. With a malformed OpenAI key the chat model does not start. Neither message shows the key.

### Getting Help

- **Documentation**: [Revenium Documentation](https://docs.revenium.io)
- **Support**: Contact Revenium support for API key or tracking issues
- **Community**: [n8n Community Forum](https://community.n8n.io) for general n8n questions

## Contributing

See [CONTRIBUTING.md](https://github.com/revenium/revenium-middleware-openai-n8n/blob/HEAD/CONTRIBUTING.md)

## Code of Conduct

See [CODE_OF_CONDUCT.md](https://github.com/revenium/revenium-middleware-openai-n8n/blob/HEAD/CODE_OF_CONDUCT.md)

## Security

See [SECURITY.md](https://github.com/revenium/revenium-middleware-openai-n8n/blob/HEAD/SECURITY.md)

## License

This project is licensed under the MIT License - see the [LICENSE](https://github.com/revenium/revenium-middleware-openai-n8n/blob/HEAD/LICENSE) file for details.

## Support

- **Website**: [www.revenium.ai](https://www.revenium.ai)
- **Documentation**: [docs.revenium.io](https://docs.revenium.io)
- **Issues**: [Report bugs or request features](https://github.com/revenium/revenium-middleware-openai-n8n/issues)
- **Email**: support@revenium.io

---

**Built by Revenium**
