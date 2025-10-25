import { DataSource } from 'typeorm';

export default new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'Ac-12643577',
  database: 'nest-prod',
  entities: ['**/*.entity.js'],
  migrations: ['migtations/*.js'],
});
