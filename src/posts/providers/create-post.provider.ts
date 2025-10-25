import {
  BadRequestException,
  Body,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { CreatePostDto } from '../dtos/create-post.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from '../post.entity';
import { TagsService } from 'src/tags/providers/tags.service';
import { UsersService } from 'src/users/providers/users.service';
import { ActiveUser } from 'src/auth/decorators/activeUser.decorator';
import { User } from 'src/users/user.entity';

@Injectable()
export class CreatePostProvider {
  constructor(
    @InjectRepository(Post)
    private readonly postsRepository: Repository<Post>,
    private readonly tagsService: TagsService,
    private readonly usersService: UsersService,
  ) {}
  public async create(createPostDto: CreatePostDto, user: ActiveUser) {
    let author: User;
    let tags: Post['tags'];
    try {
      author = await this.usersService.findOneById(user.sub);

      tags = await this.tagsService.findMultipleTags(createPostDto.tags ?? []);
    } catch (error) {
      throw new ConflictException(error);
    }

    if (createPostDto.tags?.length !== tags.length) {
      throw new BadRequestException('Please check your tag ids');
    }
    //by setting cascade to true in Post entity, we dont need create meta option here anymore.
    const post = this.postsRepository.create({
      ...createPostDto,
      author: author,
      tags: tags,
    });

    try {
      //why not transaction here?
      //because it is only one action on the database unlike createMany in user service
      return await this.postsRepository.save(post);
    } catch (error) {
      throw new ConflictException(error, {
        description: 'Ensure post slug is unique',
      });
    }
  }
}
