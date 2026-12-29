# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-29

### Changed

- A Revenium API key that holds a space, a line break or another character that is not visible ASCII inside it is no longer sent or shown in the log. The workflow runs as before, and a warning says usage is not being recorded. Such a Revenium key never recorded usage.
- The Revenium OpenAI Chat Model node now refuses an OpenAI API key that holds such a character, with an error that does not show the key.
- Debug log lines say only whether a Revenium API key is set.

### Fixed

- Usage records, including those of streamed answers, now say when OpenAI reports that the answer was cut off for length, stopped by a content filter or ended by a function or custom tool call, instead of showing a normal ending
- Streamed replies that are read to their end now send one usage record. The README says what the record holds and what is not tracked yet.
- Streamed replies on a model changed by `bindTools`, `withStructuredOutput` or `withConfig` now send usage records in the same way as other streamed replies. The README lists the streamed calls that are not tracked yet.
- The Revenium OpenAI Chat Model node no longer applies its own 60 second limit, or the limit set in `REVENIUM_STREAM_TIMEOUT`, to streamed replies. That environment variable is no longer read.
- Structured output (`json_schema`) answers from Chat Completions that are not streamed and that OpenAI cuts off for length or stops with a content filter now send a usage record when OpenAI reports usage. OpenAI may be asked again after such an answer. Each such answer that reports usage gets its own record, so recorded calls and cost can rise. Filtered ones count as failed calls.
- The Revenium OpenAI Chat Model node now uses a Top P or Max Retries of 0, and a Sampling Temperature of 0 on models it sends a temperature to. Before, it used the default instead (1, 2 and 0.7). Workflows with a saved 0 can give different answers, and with Max Retries 0 the node itself does not try a failed call again.
- Answers that are not streamed and that come without usage no longer send a record with zero tokens. A warning is logged instead, so the number of recorded calls can fall.
- Usage records can now hold OpenAI's cache write count, which was always recorded as 0. When they do, recorded input drops by the same number, unless the count is larger than the input. The total does not change. Recorded cost can rise for models with their own cache write price.
- Usage records of answers that are not streamed now hold the try number (`retryNumber`): 0 for the first try of a call to OpenAI, then 1, 2 and so on. Tries that failed without a record count too. Recorded tokens, cost and the number of records do not change.
- Usage records now report the 12-hour part of a cache write (`cacheCreation12hTokenCount`) when OpenAI's Responses API gives a valid one. This entry changes no other count. Recorded cost can rise for models with their own 12-hour cache write price.

### Security

- Releases are published only from GitHub after a malware scan; the scan report is attached to each GitHub release.

## [0.1.9] - 2026-06-04

### Changed

- Map cached tokens as cache reads in token usage logging
- Rename n8n UI fields from organizationId/productId to organizationName/productName

### Documentation

- Rewrite README aligning with Anthropic n8n template
- Standardize README sections and add bugs field to package.json

## [0.1.8] - 2026-02-19

### Added

- Tool metering support (meterTool, reportToolCall, setToolContext)
- outputFields feature for automatic result extraction
- Fetch timeout to sendToolEvent

### Fixed

- meterTool sync throw and DRY violation in reportToolCall

## [0.1.7] - 2026-02-06

### Added

- Public allowlist for npm publishing

## [0.1.6] - 2026-01-21

### Added

- Prompt capture functionality (opt-in via REVENIUM_CAPTURE_PROMPTS)
- System prompt, input messages, and output response tracking
- Automatic credential sanitization with 13 comprehensive patterns
- Summary printer for human-readable and JSON output
- Support for teamId in credentials
- Support for printSummary configuration

### Changed

- Enhanced credential sanitization with 13 comprehensive patterns
- Added support for AWS access keys (AKIA\*)
- Added support for GitHub tokens (ghp*\*, ghs*\*)
- Added support for JWT tokens
- Improved API key, token, password, and secret detection
- More specific pattern matching for OpenAI project keys (sk-proj-\*)
- More specific pattern matching for Anthropic keys (sk-ant-\*)
- More specific pattern matching for Perplexity keys (pplx-\*)
- Updated UsageMetadata interface with capturePrompts and maxPromptSize
- Updated CreateCompletionRequest with prompt fields
- Updated ReveniumOpenAICredentials with printSummary and teamId

### Security

- Strengthened credential sanitization to prevent accidental exposure
- Pattern order optimized for security (most specific patterns first)

## [0.1.4] - 2025-11-21

### Changed

- Remove unstable `chatgpt-4o-latest` model alias
- Migrate API URLs from api.revenium.io to api.revenium.ai
- Fix API schema: `middlewareSource` field naming (camelCase)
- Add missing StopReason enum values

### Fixed

- Integration test endpoints and headers
- Validation logic for numeric values

## [0.1.0] - Initial Release

### Added

- ReveniumOpenAIChatModel node for n8n
- ReveniumAIAgent node for n8n
- Automatic usage metering to Revenium
- LangChain integration
- Support for OpenAI GPT-4o, GPT-4, and GPT-3.5 models
- Token usage tracking (prompt, completion, total)
- Cost and performance metrics monitoring
- Fire-and-forget async tracking (non-blocking)
- Circuit breaker for Revenium API resilience

[1.0.0]: https://github.com/revenium/revenium-middleware-openai-n8n/releases/tag/v1.0.0
[0.1.9]: https://github.com/revenium/revenium-middleware-openai-n8n/releases/tag/v0.1.9
