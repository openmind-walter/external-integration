import { NestFactory } from '@nestjs/core';
import AppModule from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
		
    origin: '*',
  
  })
  await app.listen(process.env.SERVER_PORT ?? 3000);

  console.log(`Application is running on: http://localhost:${process.env.SERVER_PORT }`);
}
bootstrap();
