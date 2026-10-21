export const VMSG = {
  REQUIRED: (field: string) => `${field} is required`,
  INVALID_TYPE: (field: string, expectedType: string) => 
    `${field} must be a valid ${expectedType}`,
  
  // String constraints
  EMPTY: (field: string) => `${field} cannot be empty`,
  MIN_LENGTH: (field: string, min: number) => 
    `${field} must be at least ${min} characters long`,
  MAX_LENGTH: (field: string, max: number) => 
    `${field} cannot exceed ${max} characters`,
  EXACT_LENGTH: (field: string, len: number) =>
    `${field} must be exactly ${len} characters`,

  // Numbers (Comparison & Bounds)
  MIN_VALUE: (field: string, min: number) =>
    `${field} must be at least ${min}`,
  MAX_VALUE: (field: string, max: number) =>
    `${field} cannot exceed ${max}`,
  RANGE: (field: string, min: number, max: number) =>
    `${field} must be between ${min} and ${max}`,
  GREATER_THAN: (field: string, val: number) =>
    `${field} must be greater than ${val}`,
  LESS_THAN: (field: string, val: number) =>
    `${field} must be less than ${val}`,

  // Numbers (Properties & Classifications)
  INTEGER: (field: string) => `${field} must be an integer`,
  POSITIVE: (field: string) => `${field} must be a positive number`,
  POSITIVE_INT: (field: string) => `${field} must be a positive integer`,
  NON_NEGATIVE: (field: string) => `${field} cannot be negative`,
  NEGATIVE: (field: string) => `${field} must be a negative number`,
  MULTIPLE_OF: (field: string, step: number) =>
    `${field} must be a multiple of ${step}`,
  
  // Format constraints
  INVALID_UUID: (field = 'ID') => `${field} must be a valid UUID`,
  INVALID_EMAIL: 'Invalid email address format',
  INVALID_URL: (field = 'URL') => `${field} must be a valid URL`,
  INVALID_ENUM: (field: string, options: string[] | readonly string[]) =>
    `${field} must be one of: ${options.join(', ')}`,

  INVALID_DATE: (field = 'Date') => `${field} must be a valid date`,
  DATE_PAST: (field = 'Date') => `${field} must be in the past`,
  DATE_FUTURE: (field = 'Date') => `${field} must be in the future`,
} as const;