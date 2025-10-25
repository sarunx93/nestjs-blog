import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';

export async function dropDatabase(
  configService: ConfigService,
): Promise<void> {
  // Create connection with datasource
  const AppDataSource = await new DataSource({
    type: 'postgres',
    // entities: [User],
    synchronize: configService.get('database.synchronize'),
    port: +configService.get('database.port'),
    username: configService.get('database.user'),
    password: configService.get('database.password'),
    host: configService.get('database.host'),
    database: configService.get('database.name'),
  }).initialize();
  // drop all tables
  await AppDataSource.dropDatabase();
  // close connection
  await AppDataSource.destroy();
}
