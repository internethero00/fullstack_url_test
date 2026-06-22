import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
} from '@nestjs/common';
import { CreateJobDto } from './dto/create-job.dto';
import { JobsService } from './jobs.service';
import type { Job, JobSummary } from './jobs.types';

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Post()
  create(@Body() dto: CreateJobDto): { jobId: string } {
    const jobId = this.jobsService.create(dto.urls);
    return { jobId };
  }

  @Get()
  findAll(): JobSummary[] {
    return this.jobsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Job {
    return this.jobsService.findOne(id);
  }

  @Delete(':id')
  @HttpCode(200)
  cancel(@Param('id') id: string): Job {
    return this.jobsService.cancel(id);
  }
}
