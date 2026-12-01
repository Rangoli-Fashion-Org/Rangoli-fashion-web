import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

export interface VideoReelDto {
  title: string;
  videoUrl: string;
  videoType?: string;
  thumbnailUrl?: string;
  badgeText?: string;
  viewCount?: string;
  displayOrder?: number;
  isActive?: boolean;
  productId?: string;
}

@Injectable()
export class ReelsService {
  constructor(private readonly prisma: PrismaService) {}

  private detectVideoType(url: string, currentType?: string): string {
    if (currentType && currentType !== 'AUTO') return currentType;
    const lower = (url || '').toLowerCase();
    if (lower.includes('instagram.com')) return 'INSTAGRAM';
    if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'YOUTUBE_SHORTS';
    return 'DIRECT_CDN';
  }

  async findActive() {
    return this.prisma.videoReel.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            regularPrice: true,
            salePrice: true,
            images: {
              take: 1,
              orderBy: { displayOrder: 'asc' },
              select: { url: true },
            },
          },
        },
      },
    });
  }

  async adminFindAll() {
    return this.prisma.videoReel.findMany({
      orderBy: { displayOrder: 'asc' },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            regularPrice: true,
            salePrice: true,
            images: {
              take: 1,
              orderBy: { displayOrder: 'asc' },
              select: { url: true },
            },
          },
        },
      },
    });
  }

  async create(dto: VideoReelDto) {
    const videoType = this.detectVideoType(dto.videoUrl, dto.videoType);

    // Calculate next display order if not provided
    let displayOrder = dto.displayOrder;
    if (displayOrder === undefined) {
      const maxOrder = await this.prisma.videoReel.aggregate({
        _max: { displayOrder: true },
      });
      displayOrder = (maxOrder._max.displayOrder ?? -1) + 1;
    }

    return this.prisma.videoReel.create({
      data: {
        title: dto.title,
        videoUrl: dto.videoUrl,
        videoType,
        thumbnailUrl: dto.thumbnailUrl || null,
        badgeText: dto.badgeText || null,
        viewCount: dto.viewCount || null,
        displayOrder,
        isActive: dto.isActive ?? true,
        productId: dto.productId || null,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            regularPrice: true,
            salePrice: true,
          },
        },
      },
    });
  }

  async update(id: string, dto: Partial<VideoReelDto>) {
    const reel = await this.prisma.videoReel.findUnique({ where: { id } });
    if (!reel) {
      throw new NotFoundException('Video reel not found');
    }

    const videoType = dto.videoUrl
      ? this.detectVideoType(dto.videoUrl, dto.videoType)
      : dto.videoType;

    return this.prisma.videoReel.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.videoUrl !== undefined ? { videoUrl: dto.videoUrl } : {}),
        ...(videoType !== undefined ? { videoType } : {}),
        ...(dto.thumbnailUrl !== undefined ? { thumbnailUrl: dto.thumbnailUrl || null } : {}),
        ...(dto.badgeText !== undefined ? { badgeText: dto.badgeText || null } : {}),
        ...(dto.viewCount !== undefined ? { viewCount: dto.viewCount || null } : {}),
        ...(dto.displayOrder !== undefined ? { displayOrder: dto.displayOrder } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
        ...(dto.productId !== undefined ? { productId: dto.productId || null } : {}),
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            regularPrice: true,
            salePrice: true,
          },
        },
      },
    });
  }

  async reorder(items: { id: string; displayOrder: number }[]) {
    await this.prisma.$transaction(
      items.map((item) =>
        this.prisma.videoReel.update({
          where: { id: item.id },
          data: { displayOrder: item.displayOrder },
        }),
      ),
    );
    return { success: true, message: 'Reels reordered successfully' };
  }

  async delete(id: string) {
    const reel = await this.prisma.videoReel.findUnique({ where: { id } });
    if (!reel) {
      throw new NotFoundException('Video reel not found');
    }
    await this.prisma.videoReel.delete({ where: { id } });
    return { success: true, message: 'Video reel deleted' };
  }
}
