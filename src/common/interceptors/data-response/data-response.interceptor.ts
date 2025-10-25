import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Observable, tap, map } from 'rxjs';

interface DataResponseInterface {
  apiVersion: string;
  data: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
}

@Injectable()
export class DataResponseInterceptor implements NestInterceptor {
  constructor(private readonly configService: ConfigService) {}
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data: DataResponseInterface) => ({
        apiVersion: this.configService.get<string>('appConfig.apiVersion'),
        data: data,
      })),
    );
  }
}
