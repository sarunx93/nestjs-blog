import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { REQUEST_USER_KEY } from '../constants/auth.constatns';

export interface ActiveUser {
  sub: number;
  email: string;
}

export const ActiveUser = createParamDecorator(
  (field: keyof ActiveUser | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<{ user?: ActiveUser }>();
    const user = request[REQUEST_USER_KEY];
    return field ? user?.[field] : user;
  },
);
