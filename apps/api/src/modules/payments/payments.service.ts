import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';
import { CreateRazorpayOrderDto, VerifyPaymentDto } from './dto/payment.dto';
import { EmailService } from '../email/email.service';
import { PaymentStatus, OrderStatus, PaymentMethod } from '@prisma/client';
import * as crypto from 'crypto';
const Razorpay = require('razorpay');

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private razorpayInstance: any = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
  ) {
    const keyId = this.configService.get<string>('RAZORPAY_KEY_ID');
    const keySecret = this.configService.get<string>('RAZORPAY_KEY_SECRET');

    if (keyId && keySecret) {
      this.razorpayInstance = new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      });
      this.logger.log('Razorpay initialized successfully');
    } else {
      this.logger.warn('Razorpay credentials not fully configured in environment');
    }
  }

  async createRazorpayOrder(dto: CreateRazorpayOrderDto) {
    const order = await this.prisma.order.findUnique({
      where: { id: dto.orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException('Order has already been paid');
    }

    const amountInPaise = Math.round(Number(order.totalAmount) * 100);

    if (!this.razorpayInstance) {
      // In development when keys are empty, generate valid payment order reference
      const mockRazorpayOrderId = `order_${crypto.randomBytes(10).toString('hex')}`;
      await this.prisma.order.update({
        where: { id: order.id },
        data: { razorpayOrderId: mockRazorpayOrderId },
      });

      return {
        key: this.configService.get<string>('RAZORPAY_KEY_ID') || 'rzp_test_placeholder',
        amount: amountInPaise,
        currency: 'INR',
        name: 'Rangoli Fashions',
        description: `Order #${order.orderNumber}`,
        order_id: mockRazorpayOrderId,
        customer: {
          name: order.customerName,
          email: order.userEmail,
          contact: order.customerPhone,
        },
      };
    }

    try {
      const razorpayOrder = await this.razorpayInstance.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt: order.orderNumber,
        payment_capture: 1,
        notes: {
          orderId: order.id,
          orderNumber: order.orderNumber,
        },
      });

      await this.prisma.order.update({
        where: { id: order.id },
        data: { razorpayOrderId: razorpayOrder.id },
      });

      return {
        key: this.configService.get<string>('RAZORPAY_KEY_ID'),
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'Rangoli Fashions',
        description: `Order #${order.orderNumber}`,
        order_id: razorpayOrder.id,
        customer: {
          name: order.customerName,
          email: order.userEmail,
          contact: order.customerPhone,
        },
      };
    } catch (error: any) {
      this.logger.error('Failed to create Razorpay order', error);
      throw new BadRequestException(`Failed to initialize payment: ${error.message}`);
    }
  }

  /**
   * Idempotently marks an order as PAID & CONFIRMED and records the Payment row.
   * Safe to call from frontend verify, Razorpay webhook, or admin sync.
   */
  private async markOrderAsPaid(
    orderId: string,
    razorpayOrderId: string,
    razorpayPaymentId: string,
    razorpaySignature?: string,
  ) {
    let shouldSendEmails = false;

    const updatedOrder = await this.prisma.$transaction(async (tx) => {
      const existingOrder = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      });

      if (!existingOrder) {
        throw new NotFoundException('Order not found');
      }

      const existingPayment = await tx.payment.findFirst({
        where: {
          orderId,
          status: PaymentStatus.PAID,
        },
      });

      if (!existingPayment) {
        if (existingOrder.paymentStatus !== PaymentStatus.PAID) {
          shouldSendEmails = true;
        }
        await tx.payment.create({
          data: {
            orderId,
            paymentMethod: PaymentMethod.RAZORPAY,
            status: PaymentStatus.PAID,
            amount: existingOrder.totalAmount,
            razorpayOrderId,
            razorpayPaymentId,
            razorpaySignature: razorpaySignature || null,
          },
        });
      }

      const order = await tx.order.update({
        where: { id: orderId },
        data: {
          paymentStatus: PaymentStatus.PAID,
          status:
            existingOrder.status === OrderStatus.PENDING
              ? OrderStatus.CONFIRMED
              : existingOrder.status,
          razorpayPaymentId,
        },
        include: { items: true },
      });

      return order;
    });

    if (shouldSendEmails) {
      void this.emailService.sendOrderConfirmation(updatedOrder);
      void this.emailService.sendAdminNewOrderAlert(updatedOrder);
    }

    return updatedOrder;
  }

  async verifyPayment(dto: VerifyPaymentDto) {
    const order = await this.prisma.order.findUnique({
      where: { id: dto.orderId },
      include: { items: true },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Idempotent return if webhook already confirmed this order
    if (order.paymentStatus === PaymentStatus.PAID) {
      return {
        success: true,
        message: 'Payment already verified and order confirmed',
        order,
      };
    }

    const keySecret = this.configService.get<string>('RAZORPAY_KEY_SECRET');
    const isProduction = this.configService.get<string>('NODE_ENV') === 'production';

    if (!keySecret && isProduction) {
      throw new BadRequestException('Payment verification secret is not configured');
    }

    if (keySecret) {
      const generatedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(`${dto.razorpayOrderId}|${dto.razorpayPaymentId}`)
        .digest('hex');

      const expectedBuf = Buffer.from(generatedSignature, 'utf8');
      const actualBuf = Buffer.from(dto.razorpaySignature || '', 'utf8');

      if (
        expectedBuf.length !== actualBuf.length ||
        !crypto.timingSafeEqual(expectedBuf, actualBuf)
      ) {
        // Record failed attempt
        await this.prisma.payment.create({
          data: {
            orderId: order.id,
            paymentMethod: PaymentMethod.RAZORPAY,
            status: PaymentStatus.FAILED,
            amount: order.totalAmount,
            razorpayOrderId: dto.razorpayOrderId,
            razorpayPaymentId: dto.razorpayPaymentId,
            razorpaySignature: dto.razorpaySignature,
            errorReason: 'Payment signature verification failed',
          },
        });
        throw new BadRequestException('Invalid payment signature');
      }
    }

    const updatedOrder = await this.markOrderAsPaid(
      order.id,
      dto.razorpayOrderId,
      dto.razorpayPaymentId,
      dto.razorpaySignature,
    );

    return {
      success: true,
      message: 'Payment verified and order confirmed successfully',
      order: updatedOrder,
    };
  }

  async syncRazorpayOrderPayment(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.paymentStatus === PaymentStatus.PAID) {
      return {
        success: true,
        synced: false,
        message: 'Order is already marked as PAID',
        order,
      };
    }

    if (!order.razorpayOrderId) {
      throw new BadRequestException('No Razorpay Order ID linked to this order');
    }

    if (!this.razorpayInstance) {
      throw new BadRequestException('Razorpay credentials are not configured on the server');
    }

    try {
      const paymentsResponse = await this.razorpayInstance.orders.fetchPayments(
        order.razorpayOrderId,
      );
      const payments = paymentsResponse?.items || [];
      const capturedPayment = payments.find((p: any) => p.status === 'captured');

      if (!capturedPayment) {
        return {
          success: false,
          synced: false,
          message: 'No captured payment found in Razorpay for this order yet.',
          order,
        };
      }

      const updatedOrder = await this.markOrderAsPaid(
        order.id,
        order.razorpayOrderId,
        capturedPayment.id,
      );

      this.logger.log(
        `Admin sync confirmed order #${order.orderNumber} with Razorpay payment ${capturedPayment.id}`,
      );

      return {
        success: true,
        synced: true,
        message: 'Captured payment found in Razorpay! Order marked as PAID & CONFIRMED.',
        order: updatedOrder,
      };
    } catch (error: any) {
      this.logger.error(`Failed to sync Razorpay payment for order ${orderId}:`, error);
      throw new BadRequestException(
        `Failed to fetch payment status from Razorpay: ${error.message}`,
      );
    }
  }

  async processWebhook(
    signature: string,
    payload: any,
    rawBody: string | Buffer,
    headerEventId?: string,
  ) {
    const webhookSecret = this.configService.get<string>('RAZORPAY_WEBHOOK_SECRET');
    const isProduction = this.configService.get<string>('NODE_ENV') === 'production';

    if (!webhookSecret && isProduction) {
      throw new BadRequestException('Webhook secret is not configured');
    }

    if (webhookSecret) {
      if (!signature) {
        throw new BadRequestException('Missing Razorpay webhook signature');
      }
      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(rawBody)
        .digest('hex');

      const expectedBuf = Buffer.from(expectedSignature, 'utf8');
      const actualBuf = Buffer.from(signature, 'utf8');
      if (
        expectedBuf.length !== actualBuf.length ||
        !crypto.timingSafeEqual(expectedBuf, actualBuf)
      ) {
        this.logger.warn('Rejected Razorpay webhook due to invalid signature');
        throw new BadRequestException('Invalid webhook signature');
      }
    } else {
      this.logger.warn(
        'RAZORPAY_WEBHOOK_SECRET is not set; skipping webhook signature verification',
      );
    }

    const eventType = payload?.event;
    const eventId =
      headerEventId ||
      payload?.event_id ||
      payload?.id ||
      `evt_${eventType || 'unknown'}_${payload?.payload?.payment?.entity?.id || Date.now()}`;

    // Idempotency check
    const existingEvent = await this.prisma.paymentWebhookEvent.findUnique({
      where: { eventId },
    });

    if (existingEvent && existingEvent.processed) {
      return { status: 'already_processed' };
    }

    const webhookRecord = await this.prisma.paymentWebhookEvent.upsert({
      where: { eventId },
      update: {},
      create: {
        eventId,
        eventType: eventType || 'unknown',
        payload: payload as any,
      },
    });

    try {
      const paymentEntity = payload?.payload?.payment?.entity;
      const orderEntity = payload?.payload?.order?.entity;
      const razorpayOrderId = paymentEntity?.order_id || orderEntity?.id;
      const razorpayPaymentId = paymentEntity?.id;

      if (eventType === 'payment.captured' || eventType === 'order.paid') {
        if (razorpayOrderId) {
          const order = await this.prisma.order.findUnique({
            where: { razorpayOrderId },
          });

          if (order) {
            const expectedAmountPaise = Math.round(Number(order.totalAmount) * 100);
            const paidAmountPaise = paymentEntity?.amount ?? orderEntity?.amount;
            if (typeof paidAmountPaise === 'number' && paidAmountPaise !== expectedAmountPaise) {
              this.logger.error(
                `Webhook amount mismatch for order #${order.orderNumber}: expected ${expectedAmountPaise} paise, got ${paidAmountPaise} paise`,
              );
              throw new BadRequestException('Payment amount mismatch');
            }

            await this.markOrderAsPaid(
              order.id,
              razorpayOrderId,
              razorpayPaymentId || `rzp_wh_${Date.now()}`,
            );
            this.logger.log(
              `Webhook (${eventType}) confirmed order #${order.orderNumber} (${razorpayOrderId})`,
            );
          } else {
            this.logger.warn(
              `Webhook (${eventType}) received for unknown razorpayOrderId: ${razorpayOrderId}`,
            );
          }
        }
      } else if (eventType === 'payment.failed') {
        if (razorpayOrderId) {
          const order = await this.prisma.order.findUnique({
            where: { razorpayOrderId },
          });

          if (order && order.paymentStatus !== PaymentStatus.PAID) {
            await this.prisma.payment.create({
              data: {
                orderId: order.id,
                paymentMethod: PaymentMethod.RAZORPAY,
                status: PaymentStatus.FAILED,
                amount: order.totalAmount,
                razorpayOrderId,
                razorpayPaymentId: razorpayPaymentId || null,
                errorReason:
                  paymentEntity?.error_description ||
                  paymentEntity?.error_reason ||
                  'Payment failed via Razorpay webhook',
              },
            });
          }
        }
      }

      await this.prisma.paymentWebhookEvent.update({
        where: { id: webhookRecord.id },
        data: {
          processed: true,
          processedAt: new Date(),
        },
      });

      return { status: 'success' };
    } catch (err: any) {
      this.logger.error(`Webhook processing failed for event ${eventId}:`, err);
      throw err;
    }
  }
}

