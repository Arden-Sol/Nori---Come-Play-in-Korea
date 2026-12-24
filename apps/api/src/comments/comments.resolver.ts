import { Inject, UseGuards } from '@nestjs/common';
import { Args, Context, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import type { Request } from 'express';
import { LoginGuard, LoginUser } from '#guards';
import { readSessionToken } from '../auth/session-cookie.js';
import { SessionService } from '../auth/session.service.js';
import { User } from '../users/user.model.js';
import {
  CreateCommentArgs,
  parseAfter,
  parseCreateCommentArgs,
  parseUpdateCommentArgs,
  UpdateCommentArgs,
} from './comment-args.js';
import { Comment, CommentPage } from './comment.model.js';
import { CommentsService } from './comments.service.js';

@Resolver(() => Comment)
export class CommentsResolver {
  constructor(
    @Inject(CommentsService) private readonly commentsService: CommentsService,
    @Inject(SessionService) private readonly sessionService: SessionService,
  ) {}

  @Query(() => CommentPage, { description: '아이템의 댓글. 10개씩 돌려준다.' })
  async comments(
    @Context('req') req: Request,
    @Args('itemId', { type: () => Int }) itemId: number,
    @Args('after', {
      type: () => String,
      nullable: true,
      description: '앞에서 받은 nextCursor. 넣지 않으면 처음부터',
    })
    after?: string | null,
  ): Promise<CommentPage> {
    const cursor = parseAfter(after);
    return this.commentsService.list(
      itemId,
      cursor,
      await this.findUserId(req),
    );
  }

  @Query(() => Comment, {
    nullable: true,
    description: '로그인한 회원 자신의 댓글. 없거나 비회원이면 null',
  })
  async myComment(
    @Context('req') req: Request,
    @Args('itemId', { type: () => Int }) itemId: number,
  ): Promise<Comment | null> {
    return this.commentsService.findMine(itemId, await this.findUserId(req));
  }

  @Mutation(() => Comment, {
    description:
      '댓글과 별점을 쓴다. 아이템마다 하나만 쓸 수 있고, 시작하지 않은 축제에는 쓸 수 없다.',
  })
  @UseGuards(LoginGuard)
  createComment(
    @LoginUser() user: User,
    @Args() args: CreateCommentArgs,
  ): Promise<Comment> {
    return this.commentsService.create(user.id, parseCreateCommentArgs(args));
  }

  @Mutation(() => Comment, { description: '자신의 댓글을 고친다.' })
  @UseGuards(LoginGuard)
  updateComment(
    @LoginUser() user: User,
    @Args() args: UpdateCommentArgs,
  ): Promise<Comment> {
    return this.commentsService.update(user.id, parseUpdateCommentArgs(args));
  }

  @Mutation(() => Int, {
    description: '자신의 댓글을 지우고, 지운 댓글의 id를 돌려준다.',
  })
  @UseGuards(LoginGuard)
  deleteComment(
    @LoginUser() user: User,
    @Args('id', { type: () => Int }) id: number,
  ): Promise<number> {
    return this.commentsService.delete(user.id, id);
  }

  // 비회원도 볼 수 있는 쿼리라 LoginGuard를 쓰지 않는다.
  private async findUserId(req: Request): Promise<number | undefined> {
    const user = await this.sessionService.findUser(readSessionToken(req));
    return user?.id;
  }
}
