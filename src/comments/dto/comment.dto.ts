import { IsString, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCommentDto {
  @ApiProperty({ 
    example: 'Super événement ! J\'ai hâte d\'y participer.',
    minLength: 1,
    maxLength: 500
  })
  @IsString()
  @MinLength(1, { message: 'Le commentaire ne peut pas être vide' })
  @MaxLength(500, { message: 'Le commentaire ne peut pas dépasser 500 caractères' })
  content: string;
}