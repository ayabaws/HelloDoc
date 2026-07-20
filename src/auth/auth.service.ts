import { Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { UserStatus, User } from '../users/user.entity';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { MailService } from '../notifications/mail.service';
import { SmsService } from '../notifications/sms.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private mailService: MailService,
    private smsService: SmsService,
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Adresse e-mail ou mot de passe incorrect.');
    }

    // Check if account is active
    if (user.statut === UserStatus.INACTIVE) {
      throw new ForbiddenException('Ce compte a été désactivé. Contactez l\'administrateur.');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Adresse e-mail ou mot de passe incorrect.');
    }

    return user;
  }

  async login(email: string, password: string) {
    const user = await this.validateUser(email, password);

    // If the user is a doctor, fetch the doctor profile to get doctorId
    let doctorId: number | undefined;
    if (user.role === 'doctor') {
      const doctor = await this.usersService.findDoctorByUserId(user.id);
      doctorId = doctor?.id;
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      nom: user.nom,
      prenom: user.prenom,
      mustChangePassword: user.mustChangePassword,
      doctorId,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role,
        mustChangePassword: user.mustChangePassword,
        doctorId,
      },
    };
  }

  async register(userData: any) {
    // registerPatient handles duplicate check and patient logic
    const user = await this.usersService.registerPatient(userData);
    
    // Automatically login the newly created user
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      nom: user.nom,
      prenom: user.prenom,
      mustChangePassword: user.mustChangePassword,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role,
        mustChangePassword: user.mustChangePassword,
      },
    };
  }

  async changePassword(userId: number, currentPassword: string, newPassword: string) {
    const user = await this.usersService.findOne(userId);
    if (!user) {
      throw new UnauthorizedException('Utilisateur introuvable.');
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Mot de passe actuel incorrect.');
    }

    await this.usersService.changePassword(userId, newPassword);

    // Generate a new token without mustChangePassword
    let doctorId: number | undefined;
    if (user.role === 'doctor') {
      const doctor = await this.usersService.findDoctorByUserId(user.id);
      doctorId = doctor?.id;
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      nom: user.nom,
      prenom: user.prenom,
      mustChangePassword: false,
      doctorId,
    };

    return {
      access_token: this.jwtService.sign(payload),
      message: 'Mot de passe modifié avec succès.',
    };
  }

  async forgotPassword(identifier: string) {
    const user = await this.usersService.findByIdentifier(identifier);
    if (!user) {
      return { message: 'Si un compte est associé à cet identifiant, vous recevrez un code de réinitialisation.' };
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpHash = await bcrypt.hash(otp, 10);
    const expires = new Date();
    expires.setMinutes(expires.getMinutes() + 5); // 5 minutes expiration

    await this.usersService.update(user.id, {
      otpHash,
      otpExpires: expires,
    });

    // Check if identifier is an email (contains @)
    if (identifier.includes('@')) {
      await this.mailService.sendOtp(user.email, otp);
    } else {
      // Find the user's phone to send SMS. Since identifier matched, it might be the phone itself.
      // But we need the actual phone. For now, assume identifier IS the phone if it's not an email.
      await this.smsService.sendOtp(identifier, otp);
    }

    return { message: 'Si un compte est associé à cet identifiant, vous recevrez un code de réinitialisation.' };
  }

  async verifyOtp(identifier: string, code: string) {
    const user = await this.usersService.findByIdentifier(identifier);
    if (!user || !user.otpHash || !user.otpExpires) {
      throw new UnauthorizedException('Code invalide ou expiré. Veuillez demander un nouveau code.');
    }

    if (new Date() > user.otpExpires) {
      throw new UnauthorizedException('Code invalide ou expiré. Veuillez demander un nouveau code.');
    }

    const isCodeValid = await bcrypt.compare(code, user.otpHash);
    if (!isCodeValid) {
      throw new UnauthorizedException('Code invalide ou expiré. Veuillez demander un nouveau code.');
    }

    // Generate a temporary reset token (JWT) valid for 15 minutes to authorize the reset
    const payload = { sub: user.id, purpose: 'password_reset' };
    const resetToken = this.jwtService.sign(payload, { expiresIn: '15m' });

    // Invalidate the OTP so it can't be reused immediately
    await this.usersService.update(user.id, {
      otpHash: null,
      otpExpires: null,
    });

    return { resetToken, message: 'Code vérifié avec succès.' };
  }

  async resetPasswordWithToken(token: string, newPassword: string) {
    let decoded: any;
    try {
      decoded = this.jwtService.verify(token);
    } catch (e) {
      throw new UnauthorizedException('Jeton invalide ou expiré.');
    }

    if (decoded.purpose !== 'password_reset') {
      throw new UnauthorizedException('Jeton invalide.');
    }

    const user = await this.usersService.findOne(decoded.sub);
    if (!user) {
      throw new UnauthorizedException('Utilisateur introuvable.');
    }

    // Password rules validation (min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char)
    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!strongPasswordRegex.test(newPassword)) {
      throw new UnauthorizedException('Le mot de passe ne respecte pas les critères de sécurité.');
    }

    await this.usersService.update(user.id, {
      password: newPassword,
      mustChangePassword: false,
    });

    return { message: 'Votre mot de passe a été modifié avec succès. Vous pouvez maintenant vous connecter.' };
  }
}
