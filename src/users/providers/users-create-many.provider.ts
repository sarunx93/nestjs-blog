import {
  ConflictException,
  Injectable,
  RequestTimeoutException,
} from '@nestjs/common';
import { CreateUsersDto } from '../dtos/create-user.dto';
import { User } from '../user.entity';
import { DataSource } from 'typeorm';
import { CreateManyUsersDto } from '../dtos/create-many-users.dto';

@Injectable()
export class UsersCreateManyProvider {
  constructor(private readonly dataSource: DataSource) {}
  //createMany: Transaction
  public async createMany(createManyUsersDto: CreateManyUsersDto) {
    const newUsers: User[] = [];

    // create query runner instance
    const queryRunner = this.dataSource.createQueryRunner();

    //connect query runner to data source
    try {
      await queryRunner.connect();
    } catch (error) {
      console.error(error);
      throw new RequestTimeoutException('Unable to connect to db');
    }

    //start transaction
    try {
      await queryRunner.startTransaction();
    } catch (error) {
      console.error(error);
      throw new RequestTimeoutException('Unable to connect to db');
    }

    try {
      for (const user of createManyUsersDto.users) {
        const newUser = queryRunner.manager.create(User, user);
        const result = await queryRunner.manager.save(newUser);
        newUsers.push(result);
      }
      //if successful commit
      await queryRunner.commitTransaction();
    } catch (error) {
      //else rollback
      console.error(error);
      await queryRunner.rollbackTransaction();
      throw new ConflictException('Could not complete the transaction', {
        description: String(error),
      });
    } finally {
      try {
        //release connection
        await queryRunner.release();
      } catch (error) {
        console.error(error);
        // eslint-disable-next-line no-unsafe-finally
        throw new RequestTimeoutException('Could not release', {
          description: String(error),
        });
      }
    }
    return newUsers;
  }
}
