import { Controller, Get, Post, Body, Param, Patch, Delete, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    @Post()
    @Roles('admin')
    create(@Body() body: any) {
        return this.usersService.create(body);
    }

    @Get()
    @Roles('admin')
    findAll() {
        return this.usersService.findAll();
    }

    @Get(':id')
    @Roles('admin')
    findOne(@Param('id') id: string) {
        return this.usersService.findOne(+id);
    }

    @Patch(':id')
    @Roles('admin')
    update(@Param('id') id: string, @Body() body: any) {
        return this.usersService.update(+id, body);
    }

    @Patch(':id/deactivate')
    @Roles('admin')
    deactivate(@Param('id') id: string) {
        return this.usersService.deactivate(+id);
    }

    @Patch(':id/activate')
    @Roles('admin')
    activate(@Param('id') id: string) {
        return this.usersService.activate(+id);
    }

    @Patch(':id/reset-password')
    @Roles('admin')
    resetPassword(@Param('id') id: string, @Body() body: { temporaryPassword: string }) {
        return this.usersService.resetPassword(+id, body.temporaryPassword);
    }

    @Delete(':id')
    @Roles('admin')
    remove(@Param('id') id: string) {
        return this.usersService.remove(+id);
    }
}
