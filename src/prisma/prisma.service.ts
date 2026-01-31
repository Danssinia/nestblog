import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from 'generated/prisma/client';

@Injectable()
export class PrismaService implements OnModuleInit {
    private prisma: PrismaClient;

    constructor() {
        // For Prisma v7, we need to handle the new requirements
        try {
            this.prisma = new PrismaClient({} as any);
        } catch (error) {
            // Fallback for older versions or different configurations
            this.prisma = new (PrismaClient as any)();
        }
    }

    async onModuleInit() {
        await this.prisma.$connect();
    }

    // Expose Prisma client methods
    get user() {
        return this.prisma.user;
    }

    get post() {
        return this.prisma.post;
    }

    get $transaction() {
        return this.prisma.$transaction.bind(this.prisma);
    }

    async $disconnect() {
        await this.prisma.$disconnect();
    }
}
