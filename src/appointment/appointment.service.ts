import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment } from './appointment.entity';

@Injectable()
export class AppointmentService {
    constructor(
        @InjectRepository(Appointment)
        private appointmentRepository: Repository<Appointment>,
    ) {}

    create(data: Partial<Appointment>) {
        const appointment = this.appointmentRepository.create(data);
        return this.appointmentRepository.save(appointment);
    }

    findAll() {
        return this.appointmentRepository.find({
            relations: { patient: true, doctor: true },
        });
    }

    findByDoctor(doctorId: number) {
        return this.appointmentRepository.find({
            where: { doctor: { id: doctorId } },
            relations: { patient: true, doctor: true },
        });
    }

    findOne(id: number) {
        return this.appointmentRepository.findOne({
            where: { id },
            relations: { patient: true, doctor: true },
        });
    }

    async update(id: number, data: Partial<Appointment>) {
        await this.appointmentRepository.update(id, data);
        return this.findOne(id);
    }

    remove(id: number) {
        return this.appointmentRepository.delete(id);
    }
}