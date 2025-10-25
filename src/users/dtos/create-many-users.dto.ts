import { IsArray, IsNotEmpty, ValidateNested } from 'class-validator';
import { CreateUsersDto } from './create-user.dto';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateManyUsersDto {
  //validate array of objects
  @ApiProperty({
    type: 'array',
    required: true,
    items: {
      type: 'User',
    },
  })
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateUsersDto)
  users: CreateUsersDto[];
}
