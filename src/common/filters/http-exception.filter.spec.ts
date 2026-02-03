import { HttpExceptionFilter } from "./http-exception.filter";
import { ArgumentsHost, BadRequestException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";

describe("HttpExceptionFilter", () => {
  let filter: HttpExceptionFilter;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HttpExceptionFilter],
    }).compile();

    filter = module.get<HttpExceptionFilter>(HttpExceptionFilter);
  });

  it("should be defined", () => {
    expect(filter).toBeDefined();
  });

  it('should parse "field|message" validation errors correctly', () => {
    const mockJson = jest.fn();
    const mockStatus = jest.fn().mockReturnValue({ json: mockJson });
    const mockGetResponse = jest.fn().mockReturnValue({ status: mockStatus });
    const mockGetRequest = jest.fn().mockReturnValue({
      url: "/test",
      method: "POST",
      headers: {},
    });

    const mockHost = {
      switchToHttp: () => ({
        getResponse: mockGetResponse,
        getRequest: mockGetRequest,
      }),
    } as unknown as ArgumentsHost;

    const exception = new BadRequestException([
      "email|email must be an email",
      "password|password is too short",
    ]);

    filter.catch(exception, mockHost);

    expect(mockStatus).toHaveBeenCalledWith(400);
    expect(mockJson).toHaveBeenCalledWith(
      expect.objectContaining({
        error: expect.objectContaining({
          code: "VALIDATION_ERROR",
          details: {
            fields: [
              { field: "email", message: "email must be an email" },
              { field: "password", message: "password is too short" },
            ],
          },
        }),
      }),
    );
  });

  it("should fallback to regex parsing for legacy errors", () => {
    const mockJson = jest.fn();
    const mockStatus = jest.fn().mockReturnValue({ json: mockJson });
    const mockGetResponse = jest.fn().mockReturnValue({ status: mockStatus });
    const mockGetRequest = jest.fn().mockReturnValue({
      url: "/test",
      method: "POST",
      headers: {},
    });

    const mockHost = {
      switchToHttp: () => ({
        getResponse: mockGetResponse,
        getRequest: mockGetRequest,
      }),
    } as unknown as ArgumentsHost;

    const exception = new BadRequestException(["email must be an email"]);

    filter.catch(exception, mockHost);

    expect(mockJson).toHaveBeenCalledWith(
      expect.objectContaining({
        error: expect.objectContaining({
          details: {
            fields: [{ field: "email", message: "email must be an email" }],
          },
        }),
      }),
    );
  });
});
