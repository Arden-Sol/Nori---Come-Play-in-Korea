import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo';
import { formatGraphQLError } from '#errors';
import { UsersModule } from './users/users.module.js';
import { PlacesModule } from './places/places.module.js';
import { HealthResolver } from './health/health.resolver.js';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      useGlobalPrefix: true,
      graphiql: { url: '/api/graphql' },
      formatError: formatGraphQLError,
      // Nest의 자동 변환은 예외의 원래 내용을 응답에 담으므로 끈다.
      autoTransformHttpErrors: false,
      includeStacktraceInErrorResponses: false,
    }),
    PlacesModule,
    UsersModule,
  ],
  providers: [HealthResolver],
})
export class AppModule {}
