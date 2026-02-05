## 2024-05-22 - [Backend Validation UX]
**Learning:** NestJS ValidationPipe default exception factory discards custom formatting if not explicitly handled, causing frontend to receive generic error arrays instead of field-mapped errors.
**Action:** Always override 'exceptionFactory' to format errors as 'field|message' (or structured objects) and return BadRequestException directly to ensure frontend can map errors to inputs.
