import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { INestApplication } from '@nestjs/common';

export function setupSwagger(app: INestApplication): void {
  const siteConfig = new DocumentBuilder()
    .setTitle('Quiz API - Site')
    .setDescription('API documentation for Quiz platform - User endpoints')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'Authorization',
    )
    .addTag('Auth', 'Authentication endpoints')
    .addTag('Quiz', 'Quiz endpoints')
    .build();

  const siteDocument = SwaggerModule.createDocument(app, siteConfig, {
    operationIdFactory: (controllerKey: string, methodKey: string) => methodKey,
  });

  if (siteDocument.paths) {
    Object.keys(siteDocument.paths).forEach((path) => {
      if (path.includes('/admin')) {
        delete siteDocument.paths[path];
      }
    });
  }

  SwaggerModule.setup('api', app, siteDocument, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });

  const adminConfig = new DocumentBuilder()
    .setTitle('Quiz API - Admin')
    .setDescription('API documentation for Quiz platform - Admin panel (Admin endpoints only)')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token (Admin role required)',
        in: 'header',
      },
      'Authorization',
    )
    .addTag('Quiz Admin', 'Admin Quiz Management')
    .addTag('Users Admin', 'Admin User Management')
    .build();

  const adminDocument = SwaggerModule.createDocument(app, adminConfig, {
    operationIdFactory: (controllerKey: string, methodKey: string) => methodKey,
  });

  if (adminDocument.paths) {
    Object.keys(adminDocument.paths).forEach((path) => {
      if (!path.includes('/admin')) {
        delete adminDocument.paths[path];
      }
    });
  }

  SwaggerModule.setup('api/admin', app, adminDocument, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });
}

