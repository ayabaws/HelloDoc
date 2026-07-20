import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { User } from '../users/user.entity';
import { Doctor } from '../doctor/doctor.entity';

@Entity()
export class Appointment {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    date: string;

    @Column()
    time: string;

    @Column({ default: 'pending' })
    status: string;

    @ManyToOne(() => User, (user) => user.appointments)
    patient: User;

    @ManyToOne(() => Doctor, (doctor) => doctor.appointments)
    doctor: Doctor;
}