import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole, UserStatus } from './user.entity';
import { Doctor } from '../doctor/doctor.entity';
import { Patient } from '../patient/entities/patient.entity';
import { Receptionist } from '../receptionist/receptionist.entity';
import * as bcrypt from 'bcrypt';

export interface CreateUserDto {
    nom: string;
    prenom: string;
    email: string;
    password: string;
    role: UserRole;
    phone?: string;
    specialty?: string;
    poste?: string;
    dateOfBirth?: string;
    gender?: string;
}

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
        @InjectRepository(Doctor)
        private doctorRepository: Repository<Doctor>,
        @InjectRepository(Patient)
        private patientRepository: Repository<Patient>,
        @InjectRepository(Receptionist)
        private receptionistRepository: Repository<Receptionist>,
    ) {}

    async create(userData: CreateUserDto & { mustChangePassword?: boolean }) {
        // Check for duplicate email
        const existing = await this.findByEmail(userData.email);
        if (existing) {
            throw new ConflictException('Un utilisateur avec cet e-mail existe déjà.');
        }

        const hashedPassword = await bcrypt.hash(userData.password, 10);

        const user = this.userRepository.create({
            nom: userData.nom,
            prenom: userData.prenom,
            email: userData.email,
            password: hashedPassword,
            role: userData.role,
            statut: UserStatus.ACTIVE,
            mustChangePassword: userData.mustChangePassword !== undefined ? userData.mustChangePassword : true,
        });

        const savedUser = await this.userRepository.save(user);

        // Create specialized profile based on role
        if (userData.role === UserRole.DOCTOR) {
            const doctor = this.doctorRepository.create({
                specialty: userData.specialty || 'Généraliste',
                phone: userData.phone || '',
                availability: '',
                user: savedUser,
            });
            await this.doctorRepository.save(doctor);
        } else if (userData.role === UserRole.PATIENT) {
            const patient = this.patientRepository.create({
                firstName: userData.prenom,
                lastName: userData.nom,
                dateOfBirth: userData.dateOfBirth || '2000-01-01',
                gender: userData.gender || 'Non spécifié',
                phoneNumber: userData.phone || '',
                email: userData.email,
                user: savedUser,
            });
            await this.patientRepository.save(patient);
        } else if (userData.role === UserRole.RECEPTIONIST) {
            const receptionist = this.receptionistRepository.create({
                phone: userData.phone || '',
                poste: userData.poste || '',
                user: savedUser,
            });
            await this.receptionistRepository.save(receptionist);
        }

    // Return user without password
        const { password: _, ...result } = savedUser;
        return result;
    }

    async registerPatient(userData: any) {
        // Check for duplicate email
        const existing = await this.findByEmail(userData.email);
        if (existing) {
            throw new ConflictException('Un utilisateur avec cet e-mail existe déjà.');
        }

        const hashedPassword = await bcrypt.hash(userData.password, 10);

        const user = this.userRepository.create({
            nom: userData.nom,
            prenom: userData.prenom,
            email: userData.email,
            password: hashedPassword,
            role: UserRole.PATIENT,
            statut: UserStatus.ACTIVE,
            mustChangePassword: false, // Patient sets their own password
        });

        const savedUser = await this.userRepository.save(user);

        // Check if patient exists by phone number (and doesn't have a user attached)
        let patient: Patient | null = null;
        if (userData.phone) {
            patient = await this.patientRepository.findOne({
                where: { phoneNumber: userData.phone },
                relations: { user: true }
            });
        }

        if (patient && !patient.user) {
            // Link existing patient to new user
            patient.user = savedUser;
            patient.email = userData.email;
            if (userData.dateOfBirth) patient.dateOfBirth = userData.dateOfBirth;
            if (userData.gender) patient.gender = userData.gender;
            if (userData.address) patient.address = userData.address;
            patient.firstName = userData.prenom;
            patient.lastName = userData.nom;
            await this.patientRepository.save(patient);
        } else {
            // Create new patient profile
            const newPatient = this.patientRepository.create({
                firstName: userData.prenom,
                lastName: userData.nom,
                dateOfBirth: userData.dateOfBirth || '2000-01-01',
                gender: userData.gender || 'Non spécifié',
                address: userData.address || '',
                phoneNumber: userData.phone || '',
                email: userData.email,
                user: savedUser,
            });
            await this.patientRepository.save(newPatient);
        }

        // Return user without password
        const { password: _, ...result } = savedUser;
        return result;
    }

    findAll() {
        return this.userRepository.find({
            select: { id: true, nom: true, prenom: true, email: true, role: true, statut: true, mustChangePassword: true, createdAt: true },
            order: { createdAt: 'DESC' },
        });
    }

    findOne(id: number) {
        return this.userRepository.findOne({ where: { id } });
    }

    findByEmail(email: string) {
        return this.userRepository.findOne({ where: { email } });
    }

    async findByIdentifier(identifier: string): Promise<User | null> {
        // Chercher par email
        const userByEmail = await this.findByEmail(identifier);
        if (userByEmail) return userByEmail;

        // Chercher par téléphone dans Patient, Doctor, Receptionist
        const patient = await this.patientRepository.findOne({ where: { phoneNumber: identifier }, relations: { user: true } });
        if (patient && patient.user) return patient.user;

        const doctor = await this.doctorRepository.findOne({ where: { phone: identifier }, relations: { user: true } });
        if (doctor && doctor.user) return doctor.user;

        const receptionist = await this.receptionistRepository.findOne({ where: { phone: identifier }, relations: { user: true } });
        if (receptionist && receptionist.user) return receptionist.user;

        return null;
    }

    async findDoctorByUserId(userId: number): Promise<Doctor | null> {
        return this.doctorRepository.findOne({
            where: { user: { id: userId } },
            relations: { user: true },
        });
    }

    async update(id: number, userData: Partial<User>) {
        if (userData.password) {
            userData.password = await bcrypt.hash(userData.password, 10);
        }
        await this.userRepository.update(id, userData);
        return this.findOne(id);
    }

    async deactivate(id: number) {
        await this.userRepository.update(id, { statut: UserStatus.INACTIVE });
        return this.findOne(id);
    }

    async activate(id: number) {
        await this.userRepository.update(id, { statut: UserStatus.ACTIVE });
        return this.findOne(id);
    }

    async resetPassword(id: number, temporaryPassword: string) {
        const hashedPassword = await bcrypt.hash(temporaryPassword, 10);
        await this.userRepository.update(id, {
            password: hashedPassword,
            mustChangePassword: true,
        });
        return { message: 'Mot de passe réinitialisé avec succès.' };
    }

    async changePassword(id: number, newPassword: string) {
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await this.userRepository.update(id, {
            password: hashedPassword,
            mustChangePassword: false,
        });
        return { message: 'Mot de passe modifié avec succès.' };
    }

    async findWithValidResetTokens() {
        return this.userRepository
            .createQueryBuilder('user')
            .where('user.resetPasswordToken IS NOT NULL')
            .andWhere('user.resetPasswordExpires > :now', { now: new Date() })
            .getMany();
    }

    async remove(id: number) {
        return this.userRepository.delete(id);
    }
}
