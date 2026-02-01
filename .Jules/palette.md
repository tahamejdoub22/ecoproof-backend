# Palette's Journal

## 2026-02-01 - Structured API Validation Errors
**Learning:** Backend validation errors must be structured (field|message) to enable frontend accessible form validation. Guessing fields from messages is fragile and leads to bad UX (unmapped errors).
**Action:** Always configure NestJS `ValidationPipe` to return structured data that the Exception Filter can parse into `field` and `message` properties.
