import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('test')
export class TestController {
  @Get('public')
  getPublic() {
    return { message: 'Endpoint public accessible' };
  }

  @Get('protected')
  @UseGuards(JwtAuthGuard)
  getProtected(@Req() req: any) {
    return { 
      message: 'Endpoint protégé accessible',
      user: req.user 
    };
  }
}