import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { EventsModule } from './events/events.module';
import { CommentsModule } from './comments/comments.module';
import { GeolocationModule } from './geolocation/geolocation.module';
import { EmailModule } from './email/email.module';
import { SchedulerModule } from './scheduler/scheduler.module';
import { ReportsModule } from './reports/reports.module';
import { AdminModule } from './admin/admin.module';
import { TestModule } from './test/test.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // Base de données PostgreSQL
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT) || 5432,
      username: process.env.DB_USERNAME || 'teamup',
      password: process.env.DB_PASSWORD || 'teamup_password',
      database: process.env.DB_NAME || 'teamup_db',
      autoLoadEntities: true,
      synchronize: true, // À mettre à false en production
      logging: false,
    }),

    // Rate limiting
    ThrottlerModule.forRoot([{
      ttl: 60000, // 1 minute
      limit: 100, // 100 requêtes par minute
    }]),

    // Modules métier
    AuthModule,
    UsersModule,
    EventsModule,
    CommentsModule,
    GeolocationModule,
    EmailModule,
    SchedulerModule,
    ReportsModule,
    AdminModule,
    TestModule,
  ],
})
export class AppModule {}