import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Doctor } from './doctor.entity';

@Injectable()
export class DoctorService {
    constructor(
        @InjectRepository(Doctor)
        private doctorRepository: Repository<Doctor>,
    ) { }

    create(data: Partial<Doctor>) {
        const doctor = this.doctorRepository.create(data);
        return this.doctorRepository.save(doctor);
    }

    findAll() {
        return this.doctorRepository.find({
            relations: { user: true, appointments: true },
        });
    }

    findOne(id: number) {
        return this.doctorRepository.findOne({
            where: { id },
            relations: { user: true, appointments: true },
        });
    }

    async update(id: number, data: Partial<Doctor>) {
        await this.doctorRepository.update(id, data);
        return this.findOne(id);
    }

    async remove(id: number) {
        return this.doctorRepository.delete(id);
    }
}