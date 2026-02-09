import { FormFieldType } from "../enum/formTypes";
import type { FormField } from "../types/FormField";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ValidationError = { fieldId: string; message: string };

export function validateSubmission(
  fields: FormField[],
  responses: Record<string, unknown>
): { valid: boolean; errors: ValidationError[] } {
  const errors: ValidationError[] = [];

  for (const field of fields) {
    const value = responses[field.id];

    if (field.required) {
      if (value === undefined || value === null || value === "") {
        errors.push({ fieldId: field.id, message: `${field.label || field.id} is required` });
        continue;
      }
    }

    if (value === undefined || value === null) continue;

    switch (field.type) {
      case FormFieldType.TEXT:
        if (typeof value !== "string") {
          errors.push({ fieldId: field.id, message: `${field.label || field.id} must be text` });
        }
        break;
      case FormFieldType.NUMBER:
        if (typeof value !== "number" && (typeof value !== "string" || isNaN(Number(value)))) {
          errors.push({ fieldId: field.id, message: `${field.label || field.id} must be a number` });
        }
        break;
      case FormFieldType.EMAIL:
        if (typeof value !== "string" || !EMAIL_REGEX.test(value)) {
          errors.push({ fieldId: field.id, message: `${field.label || field.id} must be a valid email` });
        }
        break;
      case FormFieldType.BOOLEAN:
        if (typeof value !== "boolean" && value !== "true" && value !== "false") {
          errors.push({ fieldId: field.id, message: `${field.label || field.id} must be true or false` });
        }
        break;
      case FormFieldType.SELECT:
        if (!Array.isArray(field.options) || !field.options.includes(String(value))) {
          errors.push({
            fieldId: field.id,
            message: `${field.label || field.id} must be one of: ${field.options?.join(", ") ?? "—"}`,
          });
        }
        break;
      default:
        // unknown type, accept any
        break;
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
