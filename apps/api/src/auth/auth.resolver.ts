import { Inject } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { parseArgs } from '../common/parse-args.js';
import { User } from '../users/user.model.js';
import { UsersService } from '../users/users.service.js';
import { GoogleTokenService } from './google-token.service.js';
import {
  clearSessionCookie,
  readSessionToken,
  setSessionCookie,
} from './session-cookie.js';
import { SessionService } from './session.service.js';

const loginArgsSchema = z.object({ idToken: z.string().min(1) });

@Resolver(() => User)
export class AuthResolver {
  constructor(
    @Inject(GoogleTokenService)
    private readonly googleToken: GoogleTokenService,
    @Inject(UsersService) private readonly usersService: UsersService,
    @Inject(SessionService) private readonly sessionService: SessionService,
  ) {}

  @Query(() => User, {
    nullable: true,
    description: '로그인한 회원. 비회원이면 null',
  })
  me(@Context('req') req: Request): Promise<User | null> {
    return this.sessionService.findUser(readSessionToken(req));
  }

  @Mutation(() => User, { description: 'Google 계정으로 로그인한다.' })
  async login(
    @Args('idToken', { type: () => String, description: 'Google ID 토큰' })
    idToken: string,
    @Context('res') res: Response,
  ): Promise<User> {
    const args = parseArgs(loginArgsSchema, { idToken });
    const profile = await this.googleToken.verify(args.idToken);
    const user = await this.usersService.saveGoogleUser(profile);
    setSessionCookie(res, await this.sessionService.create(user.id));
    return user;
  }

  @Mutation(() => Boolean, {
    description: '지금 쓰는 기기에서 로그아웃한다. 비회원이 불러도 성공이다.',
  })
  async logout(
    @Context('req') req: Request,
    @Context('res') res: Response,
  ): Promise<boolean> {
    const token = readSessionToken(req);
    if (token) await this.sessionService.delete(token);
    clearSessionCookie(res);
    return true;
  }
}
