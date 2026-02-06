import { ValidationError } from '@nestjs/common';

export interface StructuredError {
  field: string;
  message: string;
}

export function flattenValidationErrors(
  errors: ValidationError[],
  parentPath = '',
): StructuredError[] {
  return errors.flatMap((error) => {
    const propertyPath = parentPath ? `${parentPath}.${error.property}` : error.property;
    const messages: StructuredError[] = [];

    if (error.constraints) {
      messages.push({
        field: propertyPath,
        message: Object.values(error.constraints).join(', '),
      });
    }

    if (error.children && error.children.length > 0) {
      messages.push(...flattenValidationErrors(error.children, propertyPath));
    }

    return messages;
  });
}
