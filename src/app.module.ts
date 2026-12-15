import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module.js';
import { BooksModule } from './books/books.module.js';
import { LoansModule } from './loans/loans.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (c: ConfigService) => ({
        type: 'mysql' as const,
        host: c.get<string>('DB_HOST'),
        port: Number(c.get<string>('DB_PORT')),
        username: c.get<string>('DB_USERNAME'),
        password: c.get<string>('DB_PASSWORD'),
        database: c.get<string>('DB_DATABASE'),
        autoLoadEntities: true,
        synchronize: true, // hanya untuk pengembangan
      }),
    }),
    AuthModule,
    BooksModule,
    LoansModule,
  ],
})
export class AppModule {}
