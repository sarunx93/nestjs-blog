import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { dropDatabase } from '../helpers/drop-database.helper';
import { bootstrapNestApp } from '../helpers/bootstrap-nest.helper';
import request from 'supertest';

describe('[Users] @Post Endpoints', () => {
  let app: INestApplication;
  let config: ConfigService;
  let httpServer: ReturnType<typeof request>;

  beforeEach(async () => {
    app = await bootstrapNestApp();
    config = app.get<ConfigService>(ConfigService);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    httpServer = request(app.getHttpServer());
  });

  afterEach(async () => {
    await dropDatabase(config);
    await app.close();
  });

  it('/users - Endpoint is public', () => {
    return httpServer
      .post('/users')
      .send({})
      .expect(400)
      .then(({ body }) => {
        console.log(body);
      });
  });

  it('/users - firstName is mandatory', () => {
    return httpServer
      .post('/users')
      .send({ lastName: 'Doe', email: 'john@doe.com', password: 'pass12345' })
      .expect(400);
  });
  // it('/users - email is mandatory', () => {
  //   return httpServer.post('/users').send(missingEmail).expect(400);
  // });
  // it('/users - password is mandatory', () => {
  //   return httpServer.post('/users').send(missingPassword).expect(400);
  // });
  it.todo('/users - Valid request successfully creates user');
  it.todo('/users - password is not returned in response');
  it.todo('/users - googleId is not returned in response');
});
