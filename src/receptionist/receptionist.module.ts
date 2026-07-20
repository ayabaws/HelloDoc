import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Receptionist } from './receptionist.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Receptionist])],
    exports: [TypeOrmModule],
})
export class ReceptionistModule {}
