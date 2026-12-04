import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import * as cookieParser from 'cookie-parser';
import * as path from 'path';
import * as fs from 'fs';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    rawBody: true, // Needed for Razorpay webhook signature verification
  });

  // Ensure local uploads directory exists and is statically served
  const uploadsDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.useStaticAssets(uploadsDir, { prefix: '/uploads' });
  app.useStaticAssets(uploadsDir, { prefix: '/api/v1/uploads' });

  // Root /health alias for uptime monitors and health checks
  app.use('/health', (req: any, res: any, next: any) => {
    if (req.method === 'GET' && (req.path === '/' || req.path === '')) {
      return res.status(200).json({
        success: true,
        status: 'UP',
        message: 'Rangoli Fashion API is running',
        timestamp: new Date().toISOString(),
      });
    }
    next();
  });

  const port = process.env.PORT || 4000;

  const isProduction = process.env.NODE_ENV === 'production';

  // Hide Express technology fingerprint
  app.disable('x-powered-by');

  // Security headers middleware
  app.use((req: any, res: any, next: any) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (isProduction) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  // In-memory sliding-window rate limiter to mitigate brute-force & spam
  const rateStore = new Map<string, { count: number; resetAt: number }>();
  app.use((req: any, res: any, next: any) => {
    const reqPath: string = req.path || '';
    // Never throttle Razorpay server-to-server webhooks or health checks
    if (
      reqPath.includes('/payments/razorpay/webhook') ||
      reqPath.startsWith('/health')
    ) {
      return next();
    }

    const forwarded = (req.headers['x-forwarded-for'] as string) || '';
    const clientIp = forwarded.split(',')[0]?.trim() || req.ip || 'unknown';

    let limit = 150;
    let windowMs = 60 * 1000; // 1 min general
    let bucket = 'general';

    if (
      reqPath.includes('/auth/login') ||
      reqPath.includes('/auth/admin/login') ||
      reqPath.includes('/auth/register') ||
      reqPath.includes('/auth/forgot-password') ||
      reqPath.includes('/auth/reset-password')
    ) {
      limit = 12;
      windowMs = 15 * 60 * 1000; // 15 min strict auth protection
      bucket = 'auth';
    } else if (
      reqPath.includes('/settings/contact-inquiry') ||
      reqPath.includes('/newsletter/subscribe') ||
      reqPath.includes('/orders/track/')
    ) {
      limit = 20;
      windowMs = 5 * 60 * 1000; // 5 min anti-spam / enumeration protection
      bucket = 'public_write';
    }

    const key = `${bucket}:${clientIp}`;
    const now = Date.now();
    const entry = rateStore.get(key);

    if (!entry || now > entry.resetAt) {
      rateStore.set(key, { count: 1, resetAt: now + windowMs });
      // Periodic cleanup to keep memory bounded
      if (rateStore.size > 5000) {
        for (const [k, v] of rateStore.entries()) {
          if (now > v.resetAt) rateStore.delete(k);
        }
      }
      return next();
    }

    entry.count += 1;
    if (entry.count > limit) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfter));
      return res.status(429).json({
        success: false,
        statusCode: 429,
        message: 'Too many requests. Please try again later.',
      });
    }

    next();
  });

  // Global prefix
  app.setGlobalPrefix('api/v1');

  // Middleware
  app.use(cookieParser());

  // CORS configuration
  const allowedOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',').map((o) => o.trim())
    : [
        'http://localhost:3000',
        'http://localhost:3001',
        'https://rangolifashions.in',
        'https://www.rangolifashions.in',
      ];

  app.enableCors({
    origin: (origin, callback) => {
      // Allow requests with no origin (server-to-server webhooks, mobile apps, curl)
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        callback(null, true);
      } else if (!isProduction) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'), false);
      }
    },
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type,Accept,Authorization,x-razorpay-signature,x-razorpay-event-id',
  });

  // Global interceptors & filters
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );
  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalFilters(new AllExceptionsFilter());

  // Swagger Documentation (disabled in production to prevent schema enumeration)
  if (!isProduction) {
    const config = new DocumentBuilder()
      .setTitle('Rangoli Fashions REST API')
      .setDescription('Complete production-grade API for Rangoli Fashions ethnic e-commerce platform')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
  }

  await app.listen(port, '0.0.0.0');
  logger.log(`Rangoli Fashions API is running on http://0.0.0.0:${port}/api/v1`);
  logger.log(`API Swagger documentation available at http://localhost:${port}/api/docs`);
}

bootstrap();

