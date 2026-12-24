import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { formatGraphQLError } from '#errors';
import type { GraphQLContext } from './common/graphql-context.js';
import { AuthModule } from './auth/auth.module.js';
import { CommentsModule } from './comments/comments.module.js';
import { PlacesModule } from './places/places.module.js';
import { HealthResolver } from './health/health.resolver.js';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      useGlobalPrefix: true,
      graphiql: { url: '/api/graphql' },
      // 로그인 쿠키를 보내려면 응답도 필요하다.
      context: ({ req, res }: GraphQLContext) => ({ req, res }),
      formatError: formatGraphQLError,
      // Nest의 자동 변환은 예외의 원래 내용을 응답에 담으므로 끈다.
      autoTransformHttpErrors: false,
      includeStacktraceInErrorResponses: false,
    }),
    PlacesModule,
    AuthModule,
    CommentsModule,
  ],
  providers: [HealthResolver],
})
export class AppModule {}
