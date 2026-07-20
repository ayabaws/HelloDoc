import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  async sendOtp(phone: string, otp: string) {
    // Dans une véritable application, on utiliserait Twilio, Vonage, etc.
    this.logger.log(`====================================================`);
    this.logger.log(`📱 ENVOI DE SMS (Simulation)`);
    this.logger.log(`À : ${phone}`);
    this.logger.log(`Message : HelloDoc - Votre code de verification est ${otp}. Valable 5 min.`);
    this.logger.log(`====================================================`);
    
    // Simulation API delay
    await new Promise(resolve => setTimeout(resolve, 500));
  }
}
