import { Response } from 'express';

export interface SuccessResponse<T> {
  data: T;
  message?: string;
}

export interface ErrorResponse {
  error: {
    code: string;
    message: string;
  };
}

export function sendSuccess<T>(res: Response, data: T, message?: string, statusCode = 200): void {
  const body: SuccessResponse<T> = { data };
  if (message) body.message = message;
  res.status(statusCode).json(body);
}

export function sendError(res: Response, code: string, message: string, statusCode = 500): void {
  const body: ErrorResponse = { error: { code, message } };
  res.status(statusCode).json(body);
}
