import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { PrismaService } from "src/prisma/prisma.service";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(private prisma: PrismaService) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: process.env.JWT_SECRET || 'happynewyear',
        })
    }

    async validate(payload: { userId: number, email: string }) {
        const user = await this.prisma.user.findUnique({
            where: {
                id: payload.userId
            }
        })

        if (!user) {
            throw new UnauthorizedException();
        }

        return user;
    }
}