import { Controller, Post, Body } from '@nestjs/common';
import { UserSessionService } from 'src/service/create-user/create-user.service';
import { ValidationPayload } from 'src/shared/interface/validation-payload.interface';

@Controller('users')
export class UserSessionController {
  constructor(private readonly userSessionService: UserSessionService) {}

  @Post('session')
  async createUserSession(@Body() validationPayload: ValidationPayload) {
    return this.userSessionService.createUserSession(validationPayload);
  }
}
