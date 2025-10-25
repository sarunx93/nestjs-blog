import { DataSource } from 'typeorm';

export default new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'Ac-12643577',
  database: 'nestjs-blog',
  entities: ['**/*.entity.ts'],
  migrations: ['migtations/*.js'],
});
