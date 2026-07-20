import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn } from 'typeorm';
import { User } from '../users/user.entity';

@Entity()
export class Receptionist {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ nullable: true })
    phone: string;

    @Column({ nullable: true })
    poste: string;

    @OneToOne(() => User)
    @JoinColumn()
    user: User;
}
