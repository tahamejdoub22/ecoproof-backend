import { flattenValidationErrors } from './validation.util';
import { ValidationError } from '@nestjs/common';

describe('flattenValidationErrors', () => {
  it('should flatten simple top-level errors', () => {
    const errors: ValidationError[] = [
      {
        property: 'email',
        constraints: { isEmail: 'must be email' },
      } as ValidationError,
    ];
    const result = flattenValidationErrors(errors);
    expect(result).toEqual([{ field: 'email', message: 'must be email' }]);
  });

  it('should handle nested errors', () => {
    const errors: ValidationError[] = [
      {
        property: 'address',
        children: [
          {
            property: 'street',
            constraints: { isString: 'must be string' },
          } as ValidationError,
        ],
      } as ValidationError,
    ];
    const result = flattenValidationErrors(errors);
    expect(result).toEqual([{ field: 'address.street', message: 'must be string' }]);
  });

  it('should handle mixed constraints and children', () => {
    const errors: ValidationError[] = [
      {
        property: 'user',
        constraints: { isDefined: 'user is bad' },
        children: [
          {
            property: 'name',
            constraints: { isString: 'name is bad' },
          } as ValidationError,
        ],
      } as ValidationError,
    ];
    const result = flattenValidationErrors(errors);
    expect(result).toEqual([
      { field: 'user', message: 'user is bad' },
      { field: 'user.name', message: 'name is bad' },
    ]);
  });
});
