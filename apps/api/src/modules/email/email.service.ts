import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly brevoApiUrl = 'https://api.brevo.com/v3/smtp/email';

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  private formatINR(amount: any): string {
    const num = Number(amount || 0);
    return `₹${num.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  }

  private getFrontendUrl(): string {
    return (this.configService.get<string>('FRONTEND_URL') || 'https://rangolifashions.in').replace(/\/$/, '');
  }

  private getAdminUrl(): string {
    const adminUrl = this.configService.get<string>('ADMIN_URL');
    if (adminUrl) return adminUrl.replace(/\/$/, '');
    return `${this.getFrontendUrl()}/admin/dashboard`;
  }

  private async getSenderConfig(): Promise<{ name: string; email: string } | null> {
    const senderEmail = this.configService.get<string>('BREVO_SENDER_EMAIL');
    const senderName = this.configService.get<string>('BREVO_SENDER_NAME') || 'Rangoli Fashions';

    if (senderEmail) {
      return { name: senderName, email: senderEmail };
    }

    const contact = await this.prisma.contactInformation.findFirst();
    if (contact?.email) {
      return { name: senderName, email: contact.email };
    }

    return null;
  }

  private async getAdminAlertEmail(): Promise<string | null> {
    const envAdminEmail = this.configService.get<string>('ADMIN_ORDER_EMAIL');
    if (envAdminEmail) return envAdminEmail;

    const contact = await this.prisma.contactInformation.findFirst();
    if (contact?.email) return contact.email;

    return this.configService.get<string>('BREVO_SENDER_EMAIL') || null;
  }

  private async sendEmail(params: {
    to: { email: string; name?: string }[];
    subject: string;
    htmlContent: string;
  }): Promise<boolean> {
    const apiKey = this.configService.get<string>('BREVO_API_KEY');
    if (!apiKey) {
      this.logger.warn(`BREVO_API_KEY is not set; skipping email "${params.subject}"`);
      return false;
    }

    const sender = await this.getSenderConfig();
    if (!sender) {
      this.logger.warn(`BREVO_SENDER_EMAIL is not configured; skipping email "${params.subject}"`);
      return false;
    }

    try {
      const response = await fetch(this.brevoApiUrl, {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'api-key': apiKey,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          sender,
          to: params.to,
          subject: params.subject,
          htmlContent: params.htmlContent,
        }),
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        this.logger.error(`Brevo API error (${response.status}) sending "${params.subject}": ${errText}`);
        return false;
      }

      this.logger.log(`Email sent via Brevo: "${params.subject}" -> ${params.to.map((t) => t.email).join(', ')}`);
      return true;
    } catch (err: any) {
      this.logger.error(`Failed to send email "${params.subject}": ${err?.message || err}`);
      return false;
    }
  }

  private wrapShopifyLayout(bodyHtml: string): string {
    const frontendUrl = this.getFrontendUrl();
    return `
      <!DOCTYPE html>
      <html>
      <body style="margin: 0; padding: 0; background-color: #f4f5f7; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1f2937;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f4f5f7; padding: 24px 12px;">
          <tr>
            <td align="center">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden;">
                <!-- Brand Top Bar -->
                <tr>
                  <td style="padding: 20px 28px; border-bottom: 1px solid #f0f0f0; background-color: #003D2D;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="font-family: Georgia, serif; font-size: 20px; font-weight: 700; letter-spacing: 0.8px; color: #FFF8ED;">
                          RANGOLI FASHIONS
                        </td>
                        <td align="right" style="font-size: 11px; color: #E5C158; letter-spacing: 1px; text-transform: uppercase;">
                          Since 2013
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Main Body -->
                <tr>
                  <td style="padding: 28px;">
                    ${bodyHtml}
                  </td>
                </tr>

                <!-- Clean Footer -->
                <tr>
                  <td style="padding: 18px 28px; background-color: #f9fafb; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280; text-align: center; line-height: 1.5;">
                    Need help with your order? Reply or visit
                    <a href="${frontendUrl}/contact" style="color: #003D2D; font-weight: 600; text-decoration: none;">rangolifashions.in/contact</a>
                    <br />
                    Rangoli Fashions • Kakkattil, Kozhikode, Kerala
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;
  }

  private renderItemsTable(items: any[]): string {
    const rows = (items || [])
      .map(
        (item: any) => `
          <tr>
            <td style="padding: 12px 0; border-bottom: 1px solid #f0f0f0; vertical-align: middle;">
              <table role="presentation" cellspacing="0" cellpadding="0" width="100%">
                <tr>
                  ${
                    item.imageUrl
                      ? `<td width="58" style="padding-right: 12px; vertical-align: top;">
                           <img src="${item.imageUrl}" alt="${item.productName}" width="52" height="64" style="display: block; border-radius: 6px; object-fit: cover; border: 1px solid #e5e7eb;" />
                         </td>`
                      : ''
                  }
                  <td style="vertical-align: top; font-size: 13px; line-height: 1.45;">
                    <div style="font-weight: 600; color: #111827;">${item.productName}</div>
                    ${item.variantDescription ? `<div style="font-size: 12px; color: #6b7280; margin-top: 2px;">${item.variantDescription}</div>` : ''}
                    <div style="font-size: 12px; color: #6b7280; margin-top: 2px;">Qty: ${item.quantity}</div>
                  </td>
                  <td align="right" style="vertical-align: top; font-size: 13px; font-weight: 600; color: #111827; white-space: nowrap; padding-left: 10px;">
                    ${this.formatINR(item.totalPrice)}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        `,
      )
      .join('');

    return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top: 1px solid #f0f0f0;">${rows}</table>`;
  }

  /**
   * 1. Customer Order Confirmation Email (Shopify/Amazon clean style)
   */
  async sendOrderConfirmation(order: any): Promise<void> {
    if (!order?.userEmail) return;

    const frontendUrl = this.getFrontendUrl();
    const trackUrl = `${frontendUrl}/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}`;
    const addr = order.shippingAddressJson || {};
    const formattedAddress = [addr.street, addr.apartment, addr.city, addr.state, addr.postalCode, addr.country]
      .filter(Boolean)
      .join(', ');

    const html = this.wrapShopifyLayout(`
      <div style="margin-bottom: 18px;">
        <span style="display: inline-block; background-color: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 999px; text-transform: uppercase; letter-spacing: 0.5px;">
          Order Confirmed
        </span>
        <span style="float: right; font-size: 12px; color: #6b7280; padding-top: 4px;">
          Order #<strong>${order.orderNumber}</strong>
        </span>
      </div>

      <h2 style="margin: 0 0 8px; font-size: 20px; font-weight: 700; color: #111827;">
        Thank you for your order, ${order.customerName}!
      </h2>
      <p style="margin: 0 0 20px; font-size: 14px; color: #4b5563; line-height: 1.55;">
        We&apos;ve received your order and are getting it ready for dispatch from our Kakkattil store. We&apos;ll send you another email with tracking details as soon as it ships.
      </p>

      <!-- CTA Button -->
      <div style="margin: 0 0 24px;">
        <a href="${trackUrl}" style="display: inline-block; background-color: #003D2D; color: #ffffff; padding: 11px 22px; border-radius: 6px; text-decoration: none; font-size: 13px; font-weight: 600;">
          View &amp; Track Order
        </a>
      </div>

      <!-- Order Summary Heading -->
      <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.7px; color: #6b7280; margin-bottom: 8px;">
        Order Summary
      </div>
      ${this.renderItemsTable(order.items)}

      <!-- Totals -->
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top: 14px; font-size: 13px; color: #4b5563;">
        <tr>
          <td style="padding: 4px 0;">Subtotal</td>
          <td align="right" style="padding: 4px 0; color: #111827;">${this.formatINR(order.subtotal)}</td>
        </tr>
        ${
          Number(order.discountAmount) > 0
            ? `<tr>
                 <td style="padding: 4px 0; color: #b91c1c;">Discount</td>
                 <td align="right" style="padding: 4px 0; color: #b91c1c;">-${this.formatINR(order.discountAmount)}</td>
               </tr>`
            : ''
        }
        <tr>
          <td style="padding: 4px 0;">Shipping</td>
          <td align="right" style="padding: 4px 0; color: ${Number(order.shippingFee) > 0 ? '#111827' : '#059669'}; font-weight: 600;">
            ${Number(order.shippingFee) > 0 ? this.formatINR(order.shippingFee) : 'FREE'}
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 0 0; border-top: 1px solid #e5e7eb; font-size: 15px; font-weight: 700; color: #111827;">Total</td>
          <td align="right" style="padding: 12px 0 0; border-top: 1px solid #e5e7eb; font-size: 16px; font-weight: 700; color: #003D2D;">
            ${this.formatINR(order.totalAmount)}
          </td>
        </tr>
      </table>

      <!-- Customer & Shipping Details Box -->
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top: 22px; background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 14px 16px; font-size: 12px; color: #4b5563; line-height: 1.55;">
        <tr>
          <td width="50%" style="vertical-align: top; padding-right: 10px;">
            <div style="font-weight: 700; color: #111827; margin-bottom: 4px;">Shipping Address</div>
            <div>${order.customerName}</div>
            ${formattedAddress ? `<div>${formattedAddress}</div>` : ''}
            <div>Phone: ${order.customerPhone}</div>
          </td>
          <td width="50%" style="vertical-align: top; padding-left: 10px;">
            <div style="font-weight: 700; color: #111827; margin-bottom: 4px;">Payment Info</div>
            <div>Method: <strong>${order.paymentMethod}</strong></div>
            <div>Status: <strong>${order.paymentStatus}</strong></div>
          </td>
        </tr>
      </table>
    `);

    await this.sendEmail({
      to: [{ email: order.userEmail, name: order.customerName }],
      subject: `Order Confirmed #${order.orderNumber} — Rangoli Fashions`,
      htmlContent: html,
    });
  }

  /**
   * 2. Store Owner New Order Alert Email (Shopify Admin Alert style)
   */
  async sendAdminNewOrderAlert(order: any): Promise<void> {
    const adminEmail = await this.getAdminAlertEmail();
    if (!adminEmail) return;

    const adminOrderUrl = `${this.getAdminUrl()}/orders/${order.id}`;
    const addr = order.shippingAddressJson || {};
    const formattedAddress = [addr.street, addr.apartment, addr.city, addr.state, addr.postalCode]
      .filter(Boolean)
      .join(', ');

    const html = this.wrapShopifyLayout(`
      <div style="margin-bottom: 14px;">
        <span style="display: inline-block; background-color: #fef3c7; color: #92400e; border: 1px solid #fde68a; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 999px; text-transform: uppercase; letter-spacing: 0.5px;">
          New Store Order
        </span>
      </div>

      <h2 style="margin: 0 0 6px; font-size: 20px; font-weight: 700; color: #111827;">
        New Order #${order.orderNumber} (${this.formatINR(order.totalAmount)})
      </h2>
      <p style="margin: 0 0 18px; font-size: 13px; color: #4b5563;">
        <strong>${order.customerName}</strong> placed an order via <strong>${order.paymentMethod}</strong> (${order.paymentStatus}).
      </p>

      <div style="margin: 0 0 22px;">
        <a href="${adminOrderUrl}" style="display: inline-block; background-color: #003D2D; color: #ffffff; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-size: 13px; font-weight: 600;">
          Open Order in Admin
        </a>
      </div>

      ${this.renderItemsTable(order.items)}

      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top: 18px; background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 14px 16px; font-size: 12px; color: #374151; line-height: 1.6;">
        <tr>
          <td>
            <div style="font-weight: 700; color: #111827; margin-bottom: 4px;">Customer &amp; Delivery Details</div>
            <div><strong>Name:</strong> ${order.customerName}</div>
            <div><strong>Phone:</strong> ${order.customerPhone}</div>
            <div><strong>Email:</strong> ${order.userEmail}</div>
            ${formattedAddress ? `<div><strong>Address:</strong> ${formattedAddress}</div>` : ''}
            <div><strong>Order Total:</strong> ${this.formatINR(order.totalAmount)} (${order.paymentMethod} • ${order.paymentStatus})</div>
          </td>
        </tr>
      </table>
    `);

    await this.sendEmail({
      to: [{ email: adminEmail, name: 'Rangoli Fashions Admin' }],
      subject: `[New Order] #${order.orderNumber} • ${this.formatINR(order.totalAmount)} (${order.paymentMethod})`,
      htmlContent: html,
    });
  }

  /**
   * 3. Customer Order Shipped Email (Amazon / Shopify Shipment style)
   */
  async sendOrderShipped(order: any): Promise<void> {
    if (!order?.userEmail) return;

    const frontendUrl = this.getFrontendUrl();
    const trackUrl = `${frontendUrl}/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}`;

    const html = this.wrapShopifyLayout(`
      <div style="margin-bottom: 18px;">
        <span style="display: inline-block; background-color: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 999px; text-transform: uppercase; letter-spacing: 0.5px;">
          On The Way
        </span>
        <span style="float: right; font-size: 12px; color: #6b7280; padding-top: 4px;">
          Order #<strong>${order.orderNumber}</strong>
        </span>
      </div>

      <h2 style="margin: 0 0 8px; font-size: 20px; font-weight: 700; color: #111827;">
        Your order is on the way!
      </h2>
      <p style="margin: 0 0 18px; font-size: 14px; color: #4b5563; line-height: 1.55;">
        Hi <strong>${order.customerName}</strong>, great news! Your Rangoli Fashions order <strong>#${order.orderNumber}</strong> has been packed and handed over to our delivery partner.
      </p>

      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 20px; background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 14px 16px; font-size: 13px; color: #374151; line-height: 1.6;">
        <tr>
          <td>
            ${order.trackingCourier ? `<div><strong>Courier Partner:</strong> ${order.trackingCourier}</div>` : ''}
            ${order.trackingNumber ? `<div><strong>Tracking Number:</strong> <span style="font-family: monospace; font-weight: 700; color: #111827;">${order.trackingNumber}</span></div>` : ''}
          </td>
        </tr>
      </table>

      <div style="margin: 0 0 24px;">
        <a href="${trackUrl}" style="display: inline-block; background-color: #003D2D; color: #ffffff; padding: 11px 22px; border-radius: 6px; text-decoration: none; font-size: 13px; font-weight: 600;">
          Track Your Shipment
        </a>
      </div>

      ${order.items?.length ? `<div style="font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.7px; color: #6b7280; margin-bottom: 8px;">Items in this Shipment</div>${this.renderItemsTable(order.items)}` : ''}
    `);

    await this.sendEmail({
      to: [{ email: order.userEmail, name: order.customerName }],
      subject: `Your Order #${order.orderNumber} Has Shipped — Rangoli Fashions`,
      htmlContent: html,
    });
  }

  /**
   * 4. Password Reset Email
   */
  async sendPasswordReset(email: string, fullName: string, resetToken: string): Promise<void> {
    if (!email) return;
    const resetUrl = `${this.getFrontendUrl()}/account/reset-password?token=${encodeURIComponent(resetToken)}`;

    const html = this.wrapShopifyLayout(`
      <h2 style="margin: 0 0 8px; font-size: 20px; font-weight: 700; color: #111827;">
        Reset Your Password
      </h2>
      <p style="margin: 0 0 18px; font-size: 14px; color: #4b5563; line-height: 1.55;">
        Hi <strong>${fullName || 'Customer'}</strong>, we received a request to reset your Rangoli Fashions account password. Click the button below to choose a new password (valid for 1 hour).
      </p>
      <div style="margin: 0 0 22px;">
        <a href="${resetUrl}" style="display: inline-block; background-color: #003D2D; color: #ffffff; padding: 11px 22px; border-radius: 6px; text-decoration: none; font-size: 13px; font-weight: 600;">
          Reset Password
        </a>
      </div>
      <p style="margin: 0; font-size: 12px; color: #6b7280;">
        If you did not request a password reset, you can safely ignore this email.
      </p>
    `);

    await this.sendEmail({
      to: [{ email, name: fullName || 'Customer' }],
      subject: 'Password Reset Request — Rangoli Fashions',
      htmlContent: html,
    });
  }

  /**
   * 5. Contact Form Inquiry Email to Store Owner
   */
  async sendContactInquiry(data: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<boolean> {
    const adminEmail = await this.getAdminAlertEmail();
    if (!adminEmail) return false;

    const html = this.wrapShopifyLayout(`
      <div style="margin-bottom: 14px;">
        <span style="display: inline-block; background-color: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 999px; text-transform: uppercase;">
          Contact Inquiry
        </span>
      </div>
      <h2 style="margin: 0 0 12px; font-size: 18px; font-weight: 700; color: #111827;">
        ${data.subject}
      </h2>
      <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 14px 16px; font-size: 13px; color: #374151; margin-bottom: 16px;">
        <div><strong>From:</strong> ${data.name} (${data.email})</div>
      </div>
      <div style="font-size: 14px; color: #1f2937; white-space: pre-line; line-height: 1.6;">
        ${data.message}
      </div>
    `);

    return this.sendEmail({
      to: [{ email: adminEmail, name: 'Rangoli Fashions Support' }],
      subject: `[Contact] ${data.subject} — from ${data.name}`,
      htmlContent: html,
    });
  }
}
