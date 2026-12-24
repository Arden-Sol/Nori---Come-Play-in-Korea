import { Injectable } from '@nestjs/common';
import { db } from '#prisma/db.js';
import type { User } from './user.model.js';

export type GoogleProfile = {
  // Google 계정 식별값. 이메일은 바뀔 수 있어 이 값으로 회원을 구분한다.
  sub: string;
  name: string;
  email: string;
};

@Injectable()
export class UsersService {
  // 처음 온 회원은 만들고, 다시 온 회원은 이름과 이메일을 Google의 값으로 맞춘다.
  saveGoogleUser({ sub, name, email }: GoogleProfile): Promise<User> {
    return db.orm.public.User.select('id', 'name').upsert({
      create: { googleSub: sub, name, email },
      update: { name, email },
      conflictOn: { googleSub: sub },
    });
  }
}
