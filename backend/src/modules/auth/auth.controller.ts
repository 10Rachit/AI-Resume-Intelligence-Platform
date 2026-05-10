import { Request, Response, NextFunction } from 'express';
import { created, ok } from '../../utils/apiResponse';
import { loginUser, registerUser } from './auth.service';
import { RegisterInput, LoginInput } from './auth.types';

export async function registerHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const result = await registerUser(req.body as RegisterInput);
    return created(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function loginHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const result = await loginUser(req.body as LoginInput);
    return ok(res, result);
  } catch (err) {
    return next(err);
  }
}

