# Bivia (Articul8)

Bivia is a decision engine, not an OpenAI-compatible chat model.

Use the native OmniRoute endpoint:

`POST /api/v1/bivia`

Supported operations are a closed set and requests are validated before proxying upstream.

Authentication:
- API keys / OAuth tokens prefixed with `ory_at_` are sent upstream as `Authorization: Bearer <token>`.

Example body:

```json
{ "operation": "boolean", "input": { "question": "Is this valid?" } }
```
