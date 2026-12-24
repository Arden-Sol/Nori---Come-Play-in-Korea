import { Inject } from '@nestjs/common';
import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import type { Response } from 'express';
import { z } from 'zod';
import { parseArgs } from '../common/parse-args.js';
import { User } from '../users/user.model.js';
import { UsersService } from '../users/users.service.js';
import { GoogleTokenService } from './google-token.service.js';
import { setSessionCookie } from './session-cookie.js';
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
}
