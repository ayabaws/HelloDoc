import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { User } from '../users/user.entity';
import { Doctor } from '../doctor/doctor.entity';

@Entity()
export class Consultation {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'date' })
    date: string;

    @Column({ type: 'text' })
    diagnostic: string;

    @Column({ type: 'text', nullable: true })
    prescription: string;

    @Column({ type: 'text', nullable: true })
    notes: string;

    @Column({ default: 'terminee' })
    status: string;

    @CreateDateColumn()
    createdAt: Date;

    @ManyToOne(() => User, { nullable: false })
    patient: User;

    @ManyToOne(() => Doctor, { nullable: false })
    doctor: Doctor;
}
