import { HttpExceptionFilter } from './http-exception.filter';
import { BadRequestException, ArgumentsHost } from '@nestjs/common';

describe('HttpExceptionFilter', () => {
  let filter: HttpExceptionFilter;

  beforeEach(() => {
    filter = new HttpExceptionFilter();
  });

  const mockJson = jest.fn();
  const mockStatus = jest.fn().mockReturnValue({ json: mockJson });
  const mockGetResponse = jest.fn().mockReturnValue({ status: mockStatus });
  const mockGetRequest = jest.fn().mockReturnValue({
    url: '/test',
    method: 'POST',
    headers: {},
  });

  const mockHost = {
    switchToHttp: () => ({
      getResponse: mockGetResponse,
      getRequest: mockGetRequest,
    }),
  } as unknown as ArgumentsHost;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should handle legacy string array validation errors', () => {
    const exception = new BadRequestException(['email must be an email']);
    filter.catch(exception, mockHost);

    expect(mockJson).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: 'VALIDATION_ERROR',
          details: {
            fields: [
              {
                field: 'email',
                message: 'email must be an email',
              },
            ],
          },
        }),
      }),
    );
  });

  it('should handle new structured validation errors', () => {
    const exception = new BadRequestException([
      { field: 'email', message: 'Invalid email format provided' },
    ]);
    filter.catch(exception, mockHost);

    expect(mockJson).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: 'VALIDATION_ERROR',
          details: {
            fields: [
              {
                field: 'email',
                message: 'Invalid email format provided',
              },
            ],
          },
        }),
      }),
    );
  });

  it('should mix and match structured and string errors (robustness)', () => {
    const exception = new BadRequestException([
      { field: 'password', message: 'Too short' },
      'age must be a number',
    ]);
    filter.catch(exception, mockHost);

    expect(mockJson).toHaveBeenCalledWith(
      expect.objectContaining({
        error: expect.objectContaining({
          details: {
            fields: [
              { field: 'password', message: 'Too short' },
              { field: 'age', message: 'age must be a number' },
            ],
          },
        }),
      }),
    );
  });
});
