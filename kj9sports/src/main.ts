import { NestFactory } from '@nestjs/core';
import AppModule from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
		origin: '*',
		//origin: configService.get('ALLOWED_ORIGINS') ? configService.get<string>('ALLOWED_ORIGINS').split(',') : false,
	})
  await app.listen(process.env.SERVER_PORT ?? 3000);

  console.log(`Application is running on: http://localhost:${process.env.SERVER_PORT }`);
}
bootstrap();
