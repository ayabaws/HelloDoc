import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Consultation } from './consultation.entity';
import { ConsultationService } from './consultation.service';
import { ConsultationController } from './consultation.controller';

@Module({
    imports: [TypeOrmModule.forFeature([Consultation])],
    controllers: [ConsultationController],
    providers: [ConsultationService],
    exports: [ConsultationService],
})
export class ConsultationModule { }
