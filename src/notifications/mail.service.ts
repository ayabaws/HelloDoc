import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  async sendOtp(email: string, otp: string) {
    // Dans une véritable application professionnelle, on utiliserait Nodemailer, Resend, SendGrid, etc.
    this.logger.log(`====================================================`);
    this.logger.log(`📧 ENVOI D'E-MAIL (Simulation)`);
    this.logger.log(`À : ${email}`);
    this.logger.log(`Sujet : Votre code de sécurité HelloDoc`);
    this.logger.log(`Message : Votre code de vérification est ${otp}. Il expirera dans 5 minutes.`);
    this.logger.log(`====================================================`);
    
    // Simulation API delay
    await new Promise(resolve => setTimeout(resolve, 500));
  }
}
