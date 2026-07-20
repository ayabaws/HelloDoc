import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from './invoice.entity';

@Injectable()
export class InvoiceService {
    constructor(
        @InjectRepository(Invoice)
        private invoiceRepository: Repository<Invoice>,
    ) { }

    create(data: Partial<Invoice>) {
        const invoice = this.invoiceRepository.create(data);
        return this.invoiceRepository.save(invoice);
    }

    findAll() {
        return this.invoiceRepository.find({
            relations: { patient: true, consultation: true },
        });
    }

    findOne(id: number) {
        return this.invoiceRepository.findOne({
            where: { id },
            relations: { patient: true, consultation: true },
        });
    }

    async update(id: number, data: Partial<Invoice>) {
        await this.invoiceRepository.update(id, data);
        return this.findOne(id);
    }

    async remove(id: number) {
        return this.invoiceRepository.delete(id);
    }
}
