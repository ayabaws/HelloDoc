import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, ForbiddenException } from '@nestjs/common';
import { PatientService } from './patient.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('patient')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PatientController {
  constructor(private readonly patientService: PatientService) {}

  @Post()
  @Roles('admin', 'receptionist')
  create(@Body() createPatientDto: CreatePatientDto) {
    return this.patientService.create(createPatientDto);
  }

  @Get()
  @Roles('admin', 'receptionist', 'doctor')
  findAll() {
    return this.patientService.findAll();
  }

  @Get(':id')
  @Roles('admin', 'receptionist', 'doctor', 'patient')
  findOne(@Param('id') id: string, @Request() req) {
    if (req.user.role.toLowerCase() === 'patient' && req.user.id !== +id) {
      throw new ForbiddenException('403 - Accès refusé');
    }
    return this.patientService.findOne(+id);
  }

  @Patch(':id')
  @Roles('admin', 'receptionist', 'patient')
  update(@Param('id') id: string, @Body() updatePatientDto: UpdatePatientDto, @Request() req) {
    if (req.user.role.toLowerCase() === 'patient' && req.user.id !== +id) {
      throw new ForbiddenException('403 - Accès refusé');
    }
    return this.patientService.update(+id, updatePatientDto);
  }

  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.patientService.remove(+id);
  }
}
