
import { ValidationPipe, BadRequestException, ArgumentMetadata } from '@nestjs/common';
import { IsString, Min } from 'class-validator';

class TestDto {
  @IsString()
  field: string;

  @Min(10, { message: 'Custom error message' })
  value: number;
}

describe('Validation Error Mapping', () => {
  let pipe: ValidationPipe;

  beforeEach(() => {
    // Replicate logic from src/main.ts
    pipe = new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      exceptionFactory: (errors) => {
        const messages = errors.map((error) => {
          const constraints = Object.values(error.constraints || {});
          // Format: "field|message" - for easy parsing by the exception filter
          return `${error.property}|${constraints.join('. ')}`;
        });
        return new BadRequestException(messages);
      },
    });
  });

  it('should map validation errors to field and message using | delimiter', async () => {
    const metadata: ArgumentMetadata = {
      type: 'body',
      metatype: TestDto,
      data: '',
    };
    const badInput = { field: 'ok', value: 5 }; // value < 10, should fail

    try {
      await pipe.transform(badInput, metadata);
    } catch (exception) {
      expect(exception).toBeInstanceOf(BadRequestException);

      const response = (exception as BadRequestException).getResponse() as any;
      expect(response.message).toEqual(
        expect.arrayContaining([
          expect.stringMatching(/value\|Custom error message/),
        ]),
      );

      const parsedDetails = {
        fields: response.message.map((msg: string) => {
          if (msg.includes('|')) {
            const [field, ...rest] = msg.split('|');
            return { field, message: rest.join('|') };
          }
          return { field: 'unknown', message: msg };
        }),
      };

      const valueError = parsedDetails.fields.find(
        (f: any) => f.field === 'value',
      );
      expect(valueError).toBeDefined();
      expect(valueError.message).toBe('Custom error message');
    }
  });
});
