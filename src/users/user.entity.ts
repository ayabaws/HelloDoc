import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Appointment } from '../appointment/appointment.entity';

export enum UserRole {
    ADMIN = 'admin',
    RECEPTIONIST = 'receptionist',
    DOCTOR = 'doctor',
    PATIENT = 'patient',
}

export enum UserStatus {
    ACTIVE = 'actif',
    INACTIVE = 'inactif',
}

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    nom: string;

    @Column({ default: '' })
    prenom: string;

    @Column({ unique: true })
    email: string;

    @Column({ default: '' })
    password: string;

    @Column({
        type: 'enum',
        enum: UserRole,
        default: UserRole.PATIENT,
    })
    role: UserRole;

    @Column({
        type: 'enum',
        enum: UserStatus,
        default: UserStatus.ACTIVE,
    })
    statut: UserStatus;

    @Column({ default: true })
    mustChangePassword: boolean;

    @Column({ type: 'varchar', nullable: true })
    resetPasswordToken: string | null;

    @Column({ type: 'timestamp', nullable: true })
    resetPasswordExpires: Date | null;

    @Column({ type: 'varchar', nullable: true })
    otpHash: string | null;

    @Column({ type: 'timestamp', nullable: true })
    otpExpires: Date | null;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @OneToMany(() => Appointment, (appointment) => appointment.patient)
    appointments: Appointment[];
}