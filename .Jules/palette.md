# Palette's Journal

## 2026-02-06 - API Error Experience
**Learning:** Relying on regex to parse error messages for frontend display is brittle and prevents custom user-friendly messages. Structured error objects ({ field, message }) provide a superior developer experience.
**Action:** Always configure ValidationPipe exceptionFactory to return structured data, and recursively flatten nested DTO errors to preserve field paths.
