import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, ForbiddenException } from '@nestjs/common';
import { AppointmentService } from './appointment.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller('appointments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AppointmentController {
    constructor(private readonly appointmentService: AppointmentService) {}

    @Post()
    @Roles('admin', 'receptionist')
    create(@Body() body: any) {
        return this.appointmentService.create(body);
    }

    @Get()
    @Roles('admin', 'receptionist', 'doctor')
    findAll(@CurrentUser() user: any) {
        // Doctors only see their own appointments
        if (user.role === 'doctor' && user.doctorId) {
            return this.appointmentService.findByDoctor(user.doctorId);
        }
        // Admin and receptionist see all
        return this.appointmentService.findAll();
    }

    @Get(':id')
    @Roles('admin', 'receptionist', 'doctor')
    async findOne(@Param('id') id: string, @CurrentUser() user: any) {
        const appointment = await this.appointmentService.findOne(+id);
        // Doctor can only view their own appointments
        if (user.role === 'doctor' && appointment?.doctor?.id !== user.doctorId) {
            throw new ForbiddenException('Accès refusé');
        }
        return appointment;
    }

    @Put(':id')
    @Roles('admin', 'receptionist', 'doctor')
    async update(@Param('id') id: string, @Body() body: any, @CurrentUser() user: any) {
        // Doctor can only update their own appointments (accept/refuse/reschedule)
        if (user.role === 'doctor') {
            const appointment = await this.appointmentService.findOne(+id);
            if (appointment?.doctor?.id !== user.doctorId) {
                throw new ForbiddenException('Accès refusé');
            }
            // Doctor can only update status
            return this.appointmentService.update(+id, { status: body.status });
        }
        return this.appointmentService.update(+id, body);
    }

    @Delete(':id')
    @Roles('admin', 'receptionist')
    remove(@Param('id') id: string) {
        return this.appointmentService.remove(+id);
    }
}