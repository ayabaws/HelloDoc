import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Consultation } from './consultation.entity';

@Injectable()
export class ConsultationService {
    constructor(
        @InjectRepository(Consultation)
        private consultationRepository: Repository<Consultation>,
    ) {}

    create(data: Partial<Consultation>) {
        const consultation = this.consultationRepository.create(data);
        return this.consultationRepository.save(consultation);
    }

    findAll() {
        return this.consultationRepository.find({
            relations: { patient: true, doctor: true },
        });
    }

    findByDoctor(doctorId: number) {
        return this.consultationRepository.find({
            where: { doctor: { id: doctorId } },
            relations: { patient: true, doctor: true },
        });
    }

    findOne(id: number) {
        return this.consultationRepository.findOne({
            where: { id },
            relations: { patient: true, doctor: true },
        });
    }

    async update(id: number, data: Partial<Consultation>) {
        await this.consultationRepository.update(id, data);
        return this.findOne(id);
    }

    async remove(id: number) {
        return this.consultationRepository.delete(id);
    }
}
