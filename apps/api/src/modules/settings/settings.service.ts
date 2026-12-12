import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { SettingGroup } from '@prisma/client';

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  // Store Settings
  async getAllSettings() {
    const settings = await this.prisma.storeSetting.findMany();
    const result: Record<string, string> = {};
    for (const s of settings) {
      result[s.key] = s.value;
    }
    return result;
  }

  async getSettingsByGroup(group: SettingGroup) {
    return this.prisma.storeSetting.findMany({
      where: { group },
    });
  }

  async updateSetting(key: string, value: string, group: SettingGroup = SettingGroup.GENERAL) {
    return this.prisma.storeSetting.upsert({
      where: { key },
      update: { value, group },
      create: { key, value, group },
    });
  }

  // Social Links
  async getSocialLinks() {
    return this.prisma.socialLink.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
    });
  }

  async adminGetSocialLinks() {
    return this.prisma.socialLink.findMany({
      orderBy: { displayOrder: 'asc' },
    });
  }

  async upsertSocialLink(platform: string, url: string, icon?: string, displayOrder = 0) {
    return this.prisma.socialLink.upsert({
      where: { platform },
      update: { url, icon, displayOrder, isActive: true },
      create: { platform, url, icon, displayOrder, isActive: true },
    });
  }

  async updateSocialLink(
    id: string,
    data: { platform?: string; url?: string; icon?: string; displayOrder?: number; isActive?: boolean },
  ) {
    return this.prisma.socialLink.update({
      where: { id },
      data: {
        ...(data.platform !== undefined ? { platform: data.platform.trim() } : {}),
        ...(data.url !== undefined ? { url: data.url.trim() } : {}),
        ...(data.icon !== undefined ? { icon: data.icon } : {}),
        ...(data.displayOrder !== undefined ? { displayOrder: data.displayOrder } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
      },
    });
  }

  async deleteSocialLink(id: string) {
    await this.prisma.socialLink.delete({ where: { id } });
    return { success: true, message: 'Social link removed' };
  }

  // Contact Information
  async getContactInfo() {
    let contact = await this.prisma.contactInformation.findFirst();
    if (!contact) {
      contact = await this.prisma.contactInformation.create({
        data: {
          storeName: 'Rangoli Fashions',
          email: 'Rangolifashions.in@gmail.com',
          phone: '+91 9526665005',
          whatsapp: '+91 9526665005',
          address: 'Kakkattil',
          city: 'Kozhikode',
          state: 'Kerala',
          country: 'India',
          postalCode: '673507',
          businessHours: 'Mon - Sat: 10:00 AM - 8:00 PM IST',
        },
      });
    }
    return contact;
  }

  async updateContactInfo(data: any) {
    const contact = await this.getContactInfo();
    return this.prisma.contactInformation.update({
      where: { id: contact.id },
      data,
    });
  }

  // About Content
  async getAboutContent() {
    return this.prisma.aboutContent.findFirst({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
    });
  }

  async updateAboutContent(data: any) {
    const existing = await this.prisma.aboutContent.findFirst();
    if (existing) {
      return this.prisma.aboutContent.update({
        where: { id: existing.id },
        data,
      });
    }
    return this.prisma.aboutContent.create({
      data: {
        heading: data.heading || 'Style, Quality & Trust Since 2013',
        brandStory:
          data.brandStory ||
          'Established in 2013, Rangoli Fashions is a trusted fashion destination located in Kakkattil, Kozhikode, Kerala. We bring you carefully selected collections of premium kurti sets, cotton kurti sets, co-ord sets, tops and contemporary ethnic wear.',
        mission: data.mission,
        vision: data.vision,
        imageUrl: data.imageUrl,
      },
    });
  }

  // Contact Inquiries (Stored in DB instead of consuming Brevo daily email quota)
  async createContactInquiry(data: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) {
    return (this.prisma as any).contactInquiry.create({
      data: {
        name: (data.name || '').trim(),
        email: (data.email || '').trim().toLowerCase(),
        subject: (data.subject || '').trim(),
        message: (data.message || '').trim(),
        status: 'NEW',
      },
    });
  }

  async getContactInquiries() {
    return (this.prisma as any).contactInquiry.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateContactInquiryStatus(id: string, status: string) {
    return (this.prisma as any).contactInquiry.update({
      where: { id },
      data: { status },
    });
  }

  async deleteContactInquiry(id: string) {
    await (this.prisma as any).contactInquiry.delete({ where: { id } });
    return { success: true, message: 'Inquiry deleted' };
  }
}

