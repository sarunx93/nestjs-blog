import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  RequestTimeoutException,
} from '@nestjs/common';
import { GetUsersParamsDto } from '../dtos/get-users-params.dto';
import { DataSource, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateUsersDto } from '../dtos/create-user.dto';
import * as config from '@nestjs/config';
import profileConfig from 'src/users/config/profile.config';
import { UsersCreateManyProvider } from './users-create-many.provider';
import { CreateManyUsersDto } from '../dtos/create-many-users.dto';
import { CreateUserProvider } from './create-user.provider';
import { FindOneUserByEmailProvider } from './find-one-user-by-email.provider';
import { User } from '../user.entity';
import { FindOneByGoogleIdProvider } from './find-one.provider';
import {
  CreateGoogleUserProvider,
  GoogleUser,
} from './create-google-user.provider';

/**
 * Class to connect to Users table and perform business operation
 */
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepositry: Repository<User>,

    private readonly usersCreateManyProvider: UsersCreateManyProvider,

    private readonly createUserProvider: CreateUserProvider,

    private readonly findOneUserByEmailProvider: FindOneUserByEmailProvider,
    private readonly findOneByGoogleIdProvider: FindOneByGoogleIdProvider,
    private readonly createGoogleUserProvider: CreateGoogleUserProvider,
  ) {}

  public async createUser(createUserDto: CreateUsersDto) {
    return this.createUserProvider.createUser(createUserDto);
  }

  /**The method to find all users */
  public findAll(
    getUsersParamsDto: GetUsersParamsDto,
    limit: number,
    page: number,
  ) {
    throw new HttpException(
      {
        status: HttpStatus.MOVED_PERMANENTLY,
        error: 'The endpoint does not exist.',
        fileName: 'user.service.ts',
        lineNumber: 88,
      },
      HttpStatus.MOVED_PERMANENTLY,
      {
        description: 'Occured because API endpoint is moved',
        cause: new Error(),
      },
    );
  }
  /**The method to find one user */
  public async findOneById(id: number): Promise<User> {
    let user;

    try {
      user = await this.usersRepositry.findOneBy({ id });
    } catch (error) {
      console.error(error);
    }

    if (!user) {
      throw new BadRequestException('UserId not Found');
    }

    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return user;
  }

  public async createMany(createManyUsersDto: CreateManyUsersDto) {
    return await this.usersCreateManyProvider.createMany(createManyUsersDto);
  }

  public async findOneByEmail(email: string) {
    return await this.findOneUserByEmailProvider.findOneByEmail(email);
  }

  public async findOneByGoogleId(googleId: string) {
    return await this.findOneByGoogleIdProvider.findOneByGoogleId(googleId);
  }

  public async createGoogleUser(googleUser: GoogleUser) {
    return await this.createGoogleUserProvider.createGoogleUser(googleUser);
  }
}
