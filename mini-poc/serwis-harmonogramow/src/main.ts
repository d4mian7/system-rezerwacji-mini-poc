import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(3001);
  console.log('✅ Serwis Harmonogramów Lekarzy działa na http://localhost:3001');
}
bootstrap();
