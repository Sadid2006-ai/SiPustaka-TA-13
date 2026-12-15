import {
  applyDecorators,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { createReadStream } from 'fs';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { BooksService } from './books.service.js';
import { CoverInterceptor } from './cover.interceptor.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';

// Guard dijalankan lebih dulu daripada pembacaan file, sehingga 401 muncul sebelum upload diproses
const WriteRoute = () =>
  applyDecorators(UseGuards(JwtAuthGuard), UseInterceptors(CoverInterceptor));

@Controller('books')
export class BooksController {
  constructor(private readonly books: BooksService) {}

  // ---- publik ----
  @Get()
  async index() {
    return { message: 'Daftar buku', data: await this.books.findAll() };
  }

  @Get(':id')
  async show(@Param('id', ParseIntPipe) id: number) {
    return { message: 'Detail buku', data: await this.books.findOne(id) };
  }

  @Get(':id/cover')
  async cover(@Param('id', ParseIntPipe) id: number) {
    const { path, type } = await this.books.coverFile(id);
    return new StreamableFile(createReadStream(path), { type });
  }

  // ---- memerlukan token ----
  @Post()
  @WriteRoute()
  async store(
    @Body() dto: CreateBookDto,
    @UploadedFile() cover?: Express.Multer.File,
  ) {
    return {
      message: 'Buku berhasil ditambahkan',
      data: await this.books.create(dto, cover),
    };
  }

  // POST + _method=PATCH dari React (method spoofing)
  @Post(':id')
  @HttpCode(200)
  @WriteRoute()
  updateViaPost(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBookDto,
    @UploadedFile() cover?: Express.Multer.File,
  ) {
    return this.doUpdate(id, dto, cover);
  }

  @Patch(':id')
  @WriteRoute()
  updateViaPatch(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBookDto,
    @UploadedFile() cover?: Express.Multer.File,
  ) {
    return this.doUpdate(id, dto, cover);
  }

  @Put(':id')
  @WriteRoute()
  updateViaPut(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBookDto,
    @UploadedFile() cover?: Express.Multer.File,
  ) {
    return this.doUpdate(id, dto, cover);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async destroy(@Param('id', ParseIntPipe) id: number) {
    await this.books.remove(id);
    return { message: 'Buku berhasil dihapus' };
  }

  private async doUpdate(
    id: number,
    dto: UpdateBookDto,
    cover?: Express.Multer.File,
  ) {
    return {
      message: 'Buku berhasil diubah',
      data: await this.books.update(id, dto, cover),
    };
  }
}
