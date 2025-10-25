/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  BadRequestException,
  Body,
  Injectable,
  RequestTimeoutException,
} from '@nestjs/common';
import { UsersService } from 'src/users/providers/users.service';
import { CreatePostDto } from '../dtos/create-post.dto';
import { Repository } from 'typeorm';
import { Post } from '../post.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { MetaOption } from 'src/meta-options/meta-option.entity';
import { TagsService } from 'src/tags/providers/tags.service';
import { PatchPostDto } from '../dtos/patchPost.dto';
import { GetPostsDto } from '../dtos/get-posts.dto';
import { PaginationProvider } from 'src/common/pagination/providers/pagination.provider';
import { Paginated } from 'src/common/pagination/interfaces/paginated.interface';
import { CreatePostProvider } from './create-post.provider';
import { ActiveUser } from 'src/auth/decorators/activeUser.decorator';

@Injectable()
export class PostsService {
  constructor(
    //use service for other entities
    private readonly usersService: UsersService,
    //use Repo when it is the main entity of the serivce
    @InjectRepository(Post)
    private readonly postsRepository: Repository<Post>,
    @InjectRepository(MetaOption)
    private readonly metaOptionsRepository: Repository<MetaOption>,
    private readonly createPostProvider: CreatePostProvider,
    private readonly tagsService: TagsService,
    private readonly paginationProvider: PaginationProvider,
  ) {}

  public async findAll(
    postQuery: GetPostsDto,
    userId: number,
  ): Promise<Paginated<Post>> {
    //Now is the time to specify some data type instead of using generic (T)
    const posts = await this.paginationProvider.paginateQuery(
      { limit: postQuery.limit, page: postQuery.page },
      this.postsRepository,
    );
    return posts;
  }

  public async create(createPostDto: CreatePostDto, user: ActiveUser) {
    return await this.createPostProvider.create(createPostDto, user);
  }

  public async delete(id: number) {
    //with cascading and foreign key in the entity
    //this is what we have todo
    await this.postsRepository.delete(id);

    // const post = await this.postsRepository.findOneBy({ id });
    // const inversePost = await this.metaOptionsRepository.find({
    //   where: { id: post?.metaOptions?.id },
    //   relations: {
    //     post: true,
    //   },
    // });

    // if (post?.metaOptions?.id) {
    //   await this.metaOptionsRepository.delete(post?.metaOptions?.id);
    // }

    return { deleted: true, id };
  }

  public async update(patchPostDto: PatchPostDto) {
    //Find the tags
    let tags;
    let post;

    try {
      tags = await this.tagsService.findMultipleTags(patchPostDto.tags ?? []);
    } catch (error) {
      console.error(error);
      throw new RequestTimeoutException('Cannot process your request');
    }

    if (!tags || tags.length !== patchPostDto.tags?.length) {
      throw new BadRequestException('Please check you tag ids.');
    }

    try {
      post = await this.postsRepository.findOneBy({
        id: patchPostDto.id,
      });
    } catch (error) {
      console.error(error);
      throw new RequestTimeoutException('Cannot process your request');
    }
    if (!post) {
      throw new BadRequestException('Post not found');
    }
    post.title = patchPostDto.title ?? post.title;
    post.content = patchPostDto.content ?? post.content;
    post.status = patchPostDto.status ?? post.status;
    post.postType = patchPostDto.postType ?? post.postType;
    post.slug = patchPostDto.slug ?? post.slug;
    post.featuredImageUrl =
      patchPostDto.featuredImageUrl ?? post.featuredImageUrl;
    post.publishOn = patchPostDto.publishOn ?? post.publishOn;

    // Update the tags
    post.tags = tags;
    //Save the post and return
    try {
      await this.postsRepository.save(post);
    } catch (error) {
      console.error(error);
      throw new RequestTimeoutException('Unable to process your request');
    }

    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return post;
  }
}
