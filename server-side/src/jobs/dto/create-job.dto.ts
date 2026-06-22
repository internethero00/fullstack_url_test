import { ArrayMaxSize, ArrayNotEmpty, IsArray, IsUrl } from 'class-validator';

export class CreateJobDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMaxSize(1000)
  @IsUrl(
    { require_protocol: true, protocols: ['http', 'https'] },
    { each: true, message: 'each value must be a valid http(s) URL' },
  )
  urls: string[];
}
