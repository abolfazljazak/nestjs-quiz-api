import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './modules/app/app.module';
import { setupSwagger } from './config/swagger.config';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { TimeoutMiddleware } from './common/middleware/timeout.middleware';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.use(new TimeoutMiddleware().use.bind(new TimeoutMiddleware()));
  
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new TransformInterceptor());

  setupSwagger(app);

  await app.listen(process.env.PORT ?? 3000);
  console.log(`Application is running on: http://localhost:${process.env.PORT ?? 3000}`);
  console.log(`📚 Swagger Site Documentation: http://localhost:${process.env.PORT ?? 3000}/api`);
  console.log(`🔐 Swagger Admin Documentation: http://localhost:${process.env.PORT ?? 3000}/api/admin`);
}
bootstrap();
