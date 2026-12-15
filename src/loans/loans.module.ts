import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Book } from '../books/book.entity.js';
import { Loan } from './loan.entity.js';
import { LoansController } from './loans.controller.js';
import { LoansService } from './loans.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Loan, Book]), AuthModule],
  controllers: [LoansController],
  providers: [LoansService],
})
export class LoansModule {}
