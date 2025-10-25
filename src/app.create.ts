import { INestApplication } from '@nestjs/common';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import AWS from 'aws-sdk';
import { ConfigService } from '@nestjs/config';

export function appCreate(app: INestApplication): void {
  //validation pipe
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

  //Swagger Doc Config
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Nest JS Masterclass')
    .setDescription('Use he base API url as http://localhost:3000')
    .setTermsOfService('http://localhost:3000/terms ')
    .setLicense('MIT License', '')
    .addServer('http://localhost:3000')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api', app, document);

  const configService = app.get(ConfigService);
  AWS.config.update({
    credentials: {
      accessKeyId: configService.get('appConfig.awsAccessKeyId') || '',
      secretAccessKey: configService.get('appConfig.awsSecretAccessKey') || '',
    },
    region: configService.get('appConfig.awsRegion') || '',
  });

  app.enableCors();
}
