import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ForbiddenException } from '@nestjs/common';
import { ConsultationService } from './consultation.service';
import { Consultation } from './consultation.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller('consultations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ConsultationController {
    constructor(private readonly consultationService: ConsultationService) {}

    @Post()
    @Roles('admin', 'doctor')
    create(@Body() dto: Partial<Consultation>) {
        return this.consultationService.create(dto);
    }

    @Get()
    @Roles('admin', 'doctor')
    findAll(@CurrentUser() user: any) {
        // Doctor only sees their own consultations
        if (user.role === 'doctor' && user.doctorId) {
            return this.consultationService.findByDoctor(user.doctorId);
        }
        // Admin sees all
        return this.consultationService.findAll();
    }

    @Get(':id')
    @Roles('admin', 'doctor')
    async findOne(@Param('id') id: string, @CurrentUser() user: any) {
        const consultation = await this.consultationService.findOne(+id);
        if (user.role === 'doctor' && consultation?.doctor?.id !== user.doctorId) {
            throw new ForbiddenException('Accès refusé');
        }
        return consultation;
    }

    @Patch(':id')
    @Roles('admin', 'doctor')
    async update(@Param('id') id: string, @Body() dto: Partial<Consultation>, @CurrentUser() user: any) {
        // Doctor can only update their own consultations
        if (user.role === 'doctor') {
            const consultation = await this.consultationService.findOne(+id);
            if (consultation?.doctor?.id !== user.doctorId) {
                throw new ForbiddenException('Accès refusé');
            }
        }
        return this.consultationService.update(+id, dto);
    }

    @Delete(':id')
    @Roles('admin')
    remove(@Param('id') id: string) {
        return this.consultationService.remove(+id);
    }
}
