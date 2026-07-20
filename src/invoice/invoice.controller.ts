import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { InvoiceService } from './invoice.service';
import { Invoice } from './invoice.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('invoices')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InvoiceController {
    constructor(private readonly invoiceService: InvoiceService) {}

    @Post()
    @Roles('admin', 'receptionist')
    create(@Body() dto: Partial<Invoice>) {
        return this.invoiceService.create(dto);
    }

    @Get()
    @Roles('admin', 'receptionist')
    findAll() {
        return this.invoiceService.findAll();
    }

    @Get(':id')
    @Roles('admin', 'receptionist')
    findOne(@Param('id') id: string) {
        return this.invoiceService.findOne(+id);
    }

    @Patch(':id')
    @Roles('admin', 'receptionist')
    update(@Param('id') id: string, @Body() dto: Partial<Invoice>) {
        return this.invoiceService.update(+id, dto);
    }

    @Delete(':id')
    @Roles('admin')
    remove(@Param('id') id: string) {
        return this.invoiceService.remove(+id);
    }
}
