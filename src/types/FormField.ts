import { FormFieldType } from "../enum/formTypes";

export type FormField = {
  id: string;
  label: string;
  type: FormFieldType;
  options?: string[];
  required?: boolean;
};
