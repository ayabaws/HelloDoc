import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards } from '@nestjs/common';
import { DoctorService } from './doctor.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('doctors')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DoctorController {
    constructor(private readonly doctorService: DoctorService) {}

    @Post()
    @Roles('admin')
    create(@Body() body: any) {
        return this.doctorService.create(body);
    }

    @Get()
    @Roles('admin', 'receptionist', 'doctor')
    findAll() {
        // All authenticated staff can see the list of doctors
        return this.doctorService.findAll();
    }

    @Get(':id')
    @Roles('admin', 'receptionist', 'doctor')
    findOne(@Param('id') id: string) {
        return this.doctorService.findOne(+id);
    }

    @Put(':id')
    @Roles('admin')
    update(@Param('id') id: string, @Body() body: any) {
        return this.doctorService.update(+id, body);
    }

    @Delete(':id')
    @Roles('admin')
    remove(@Param('id') id: string) {
        return this.doctorService.remove(+id);
    }
}