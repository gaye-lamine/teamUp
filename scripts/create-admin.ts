import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { AuthService } from '../src/auth/auth.service';
import { User } from '../src/auth/entities/user.entity';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const userRepository = app.get<Repository<User>>(getRepositoryToken(User));

    const email = 'admin@teamup.com';
    const password = 'adminPassword123!';
    const hashedPassword = await bcrypt.hash(password, 10);

    const existingUser = await userRepository.findOne({ where: { email } });

    if (existingUser) {
        console.log(`User ${email} already exists.`);

        // Ensure role is admin
        if (existingUser.role !== 'admin') {
            existingUser.role = 'admin';
            await userRepository.save(existingUser);
            console.log(`User ${email} promoted to admin.`);
        } else {
            console.log(`User ${email} is already admin.`);
        }

    } else {
        const newUser = userRepository.create({
            email,
            password: hashedPassword,
            firstName: 'Admin',
            lastName: 'TeamUp',
            pseudo: 'SuperAdmin',
            role: 'admin',
            isEmailVerified: true,
            isActive: true,
        });

        await userRepository.save(newUser);
        console.log(`User ${email} created with password: ${password}`);
    }

    await app.close();
}

bootstrap();
