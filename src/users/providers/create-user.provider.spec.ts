import { Test, TestingModule } from '@nestjs/testing';
import { CreateUserProvider } from './create-user.provider';
import { MailService } from 'src/mail/providers/mail.service';
import { HashingProvider } from 'src/auth/providers/hashing.provider';
import { DataSource, Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../user.entity';
import { BadRequestException } from '@nestjs/common';

type MockRepository<T = any> = Partial<Record<keyof Repository<T>, jest.Mock>>;
const createMockRepository = <T = any>(): MockRepository<T> => ({
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
});
describe('CreateUserProvider', () => {
  let provider: CreateUserProvider;
  let userRepository: MockRepository;
  const user = {
    firstName: 'Jon',
    lastName: 'Doe',
    email: 'jon@doe.com',
    password: 'password',
  };
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateUserProvider,
        {
          provide: MailService,
          useValue: { sendUserWelcome: jest.fn(() => Promise.resolve()) },
        },
        {
          provide: HashingProvider,
          useValue: { hashPassword: jest.fn(() => user.password) },
        },
        { provide: DataSource, useValue: {} },
        { provide: getRepositoryToken(User), useValue: createMockRepository() },
      ],
    }).compile();
    provider = module.get<CreateUserProvider>(CreateUserProvider);
    userRepository = module.get(getRepositoryToken(User));
  });

  it('should be defined', () => {
    expect(provider).toBeDefined();
  });

  describe('createUser', () => {
    describe('When the user does not exist in database', () => {
      it('should create a new user', async () => {
        //User repo creates a new user
        userRepository.findOne?.mockReturnValue(null);
        userRepository.create?.mockReturnValue(user);
        userRepository.save?.mockReturnValue(user);

        //call a method
        const newUser = await provider.createUser(user);

        //Assertion
        //check that a user exists
        expect(userRepository.findOne).toHaveBeenCalledWith({
          where: { email: user.email },
        });

        //check that the create method was called and new user is created
        expect(userRepository.create).toHaveBeenCalledWith(user);

        //check a new user was saved to database
        expect(userRepository.save).toHaveBeenCalledWith(user);
      });
    });
    describe('When user exists', () => {
      it('throw BadRequestException', async () => {
        userRepository.findOne?.mockReturnValue(user.email);
        userRepository.create?.mockReturnValue(user);
        userRepository.save?.mockReturnValue(user);
        try {
          const newUser = await provider.createUser(user);
        } catch (error) {
          expect(error).toBeInstanceOf(BadRequestException);
        }
      });
    });
  });
});
