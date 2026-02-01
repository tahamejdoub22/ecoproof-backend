import { Test, TestingModule } from "@nestjs/testing";
import { HttpExceptionFilter } from "./http-exception.filter";
import { ArgumentsHost, BadRequestException } from "@nestjs/common";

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

  it("should format validation errors correctly (legacy/current behavior)", () => {
    const mockJson = jest.fn();
    const mockStatus = jest.fn().mockReturnValue({ json: mockJson });
    const mockGetResponse = jest.fn().mockReturnValue({ status: mockStatus });
    const mockGetRequest = jest
      .fn()
      .mockReturnValue({ url: "/test", method: "POST", headers: {} });
    const mockHttpArgumentsHost = jest.fn().mockImplementation(() => ({
      getResponse: mockGetResponse,
      getRequest: mockGetRequest,
    }));

    const mockArgumentsHost = {
      switchToHttp: mockHttpArgumentsHost,
    };

    const exception = new BadRequestException(["email must be an email"]);

    filter.catch(exception, mockArgumentsHost as unknown as ArgumentsHost);

    expect(mockStatus).toHaveBeenCalledWith(400);
    expect(mockJson).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: "VALIDATION_ERROR",
          details: {
            fields: [
              // The current regex is /^(\w+)\s/
              // "email must be an email" -> matches "email " -> field: "email"
              { field: "email", message: "email must be an email" },
            ],
          },
        }),
      }),
    );
  });

  it("should format validation errors correctly (bad guess example)", () => {
    const mockJson = jest.fn();
    const mockStatus = jest.fn().mockReturnValue({ json: mockJson });
    const mockGetResponse = jest.fn().mockReturnValue({ status: mockStatus });
    const mockGetRequest = jest
      .fn()
      .mockReturnValue({ url: "/test", method: "POST", headers: {} });
    const mockHttpArgumentsHost = jest.fn().mockImplementation(() => ({
      getResponse: mockGetResponse,
      getRequest: mockGetRequest,
    }));

    const mockArgumentsHost = {
      switchToHttp: mockHttpArgumentsHost,
    };

    // Example where the regex guess fails
    const exception = new BadRequestException(["Invalid email address"]);

    filter.catch(exception, mockArgumentsHost as unknown as ArgumentsHost);

    expect(mockJson).toHaveBeenCalledWith(
      expect.objectContaining({
        error: expect.objectContaining({
          details: {
            fields: [
              // "Invalid email address" -> matches "Invalid " -> field: "Invalid" (WRONG!)
              { field: "Invalid", message: "Invalid email address" },
            ],
          },
        }),
      }),
    );
  });

  it('should format validation errors correctly (new "field|message" format)', () => {
    const mockJson = jest.fn();
    const mockStatus = jest.fn().mockReturnValue({ json: mockJson });
    const mockGetResponse = jest.fn().mockReturnValue({ status: mockStatus });
    const mockGetRequest = jest
      .fn()
      .mockReturnValue({ url: "/test", method: "POST", headers: {} });
    const mockHttpArgumentsHost = jest.fn().mockImplementation(() => ({
      getResponse: mockGetResponse,
      getRequest: mockGetRequest,
    }));

    const mockArgumentsHost = {
      switchToHttp: mockHttpArgumentsHost,
    };

    // New format: "field|message"
    const exception = new BadRequestException(["email|Invalid email format"]);

    filter.catch(exception, mockArgumentsHost as unknown as ArgumentsHost);

    expect(mockJson).toHaveBeenCalledWith(
      expect.objectContaining({
        error: expect.objectContaining({
          details: {
            fields: [{ field: "email", message: "Invalid email format" }],
          },
        }),
      }),
    );
  });
});
