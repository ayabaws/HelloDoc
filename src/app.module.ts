import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { PatientModule } from './patient/patient.module';
import { DoctorModule } from './doctor/doctor.module';
import { AppointmentModule } from './appointment/appointment.module';
import { ConsultationModule } from './consultation/consultation.module';
import { InvoiceModule } from './invoice/invoice.module';
import { ReceptionistModule } from './receptionist/receptionist.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'ayacool40',
      database: 'clinique_db',
      autoLoadEntities: true,
      synchronize: true,
    }),
    UsersModule,
    AuthModule,
    PatientModule,
    DoctorModule,
    AppointmentModule,
    ConsultationModule,
    InvoiceModule,
    ReceptionistModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
