import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { AuthRequest } from '../auth/auth.types.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CreateLoanDto } from './dto/create-loan.dto.js';
import { UpdateLoanDto } from './dto/update-loan.dto.js';
import { LoansService } from './loans.service.js';

@Controller('loans')
@UseGuards(JwtAuthGuard) // semua endpoint peminjaman wajib token
export class LoansController {
  constructor(private readonly loans: LoansService) {}

  @Get()
  async index(@Req() req: AuthRequest) {
    return {
      message: 'Daftar peminjaman',
      data: await this.loans.findAll(req.user.id),
    };
  }

  @Get(':id')
  async show(@Param('id', ParseIntPipe) id: number, @Req() req: AuthRequest) {
    return {
      message: 'Detail peminjaman',
      data: await this.loans.findOne(id, req.user.id),
    };
  }

  @Post()
  async store(@Body() dto: CreateLoanDto, @Req() req: AuthRequest) {
    return {
      message: 'Peminjaman berhasil dicatat',
      data: await this.loans.create(req.user.id, dto),
    };
  }

  @Patch(':id')
  updateViaPatch(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateLoanDto,
    @Req() req: AuthRequest,
  ) {
    return this.doUpdate(id, dto, req);
  }

  @Put(':id')
  updateViaPut(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateLoanDto,
    @Req() req: AuthRequest,
  ) {
    return this.doUpdate(id, dto, req);
  }

  @Delete(':id')
  async destroy(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthRequest,
  ) {
    await this.loans.remove(id, req.user.id);
    return { message: 'Peminjaman berhasil dihapus' };
  }

  private async doUpdate(id: number, dto: UpdateLoanDto, req: AuthRequest) {
    return {
      message: 'Peminjaman berhasil diubah',
      data: await this.loans.update(id, req.user.id, dto),
    };
  }
}
