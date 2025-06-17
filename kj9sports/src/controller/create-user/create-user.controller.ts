
import { Controller, Param, Post } from '@nestjs/common';
import { UserSessionService } from 'src/service/create-user/create-user.service';

@Controller('users')
export class UserSessionController {
  constructor(private readonly userSessionService: UserSessionService) {}

  @Post(':userId/session')
  async createUserSession(@Param('userId') userId: string) {
    return this.userSessionService.createUserSession(userId);
  }
}

