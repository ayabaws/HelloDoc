import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { User } from '../users/user.entity';
import { Consultation } from '../consultation/consultation.entity';

@Entity()
export class Invoice {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    amount: number;

    @Column({ default: 'pending' })
    status: string; // 'paid', 'pending', 'overdue'

    @Column({ type: 'date' })
    dueDate: string;

    @Column({ type: 'date', nullable: true })
    paymentDate: string;

    @Column({ type: 'text', nullable: true })
    details: string;

    @CreateDateColumn()
    createdAt: Date;

    @ManyToOne(() => User, { nullable: false })
    patient: User;

    @ManyToOne(() => Consultation, { nullable: true })
    consultation: Consultation;
}
