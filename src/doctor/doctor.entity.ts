import { Entity, PrimaryGeneratedColumn, Column, OneToMany, OneToOne, JoinColumn } from 'typeorm';
import { Appointment } from '../appointment/appointment.entity';
import { User } from '../users/user.entity';

@Entity()
export class Doctor {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    specialty: string;

    @Column({ nullable: true })
    phone: string;

    @Column({ type: 'text', nullable: true })
    availability: string;

    @OneToOne(() => User)
    @JoinColumn()
    user: User;

    @OneToMany(() => Appointment, (appointment) => appointment.doctor)
    appointments: Appointment[];
}