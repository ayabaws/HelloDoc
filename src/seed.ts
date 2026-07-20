import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { UsersService } from './users/users.service';
import { UserRole } from './users/user.entity';
import { DataSource } from 'typeorm';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);
  const dataSource = app.get(DataSource);

  // Create Super Admin
  const adminEmail = 'superadmin@clinique.com';
  const existingAdmin = await usersService.findByEmail(adminEmail);

  if (!existingAdmin) {
    console.log('🔐 Creating Super Admin account...');
    await usersService.create({
      nom: 'Super',
      prenom: 'Admin',
      email: adminEmail,
      password: 'Admin@123',
      role: UserRole.ADMIN,
      mustChangePassword: false,
    });
    console.log(`✅ Super Admin created: ${adminEmail} / Admin@123`);
  } else {
    console.log('ℹ️  Super Admin already exists.');
  }

  await app.close();
  console.log('🎉 Seed completed.');
}

bootstrap();
