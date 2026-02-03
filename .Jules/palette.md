## 2024-05-22 - NestJS ValidationPipe Trap
**Learning:** In NestJS `ValidationPipe`, the `exceptionFactory` logic is easily bypassed if you delegate back to `new ValidationPipe().createExceptionFactory()(errors)`. This discards any custom message formatting you might have done.
**Action:** Always return a new `BadRequestException` (or similar) directly with your formatted messages in `exceptionFactory`.
