import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { SignInDto, SignUpDto } from './dto/auth.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt'
@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService
    ) { }
    async signUp(dto: SignUpDto) {
        //check if user already exists
        const existingUser = await this.prisma.user.findUnique({
            where: {
                email: dto.email
            }
        })

        if (existingUser) {
            throw new ConflictException("email already exists")
        }

        //hash password
        const hashedPassword = await bcrypt.hash(dto.password, 10)

        //create user
        const user = await this.prisma.user.create({
            data: {
                name: dto.name,
                email: dto.email,
                password: hashedPassword
            }
        })

        //generate token
        const token = this.jwtService.sign({ userId: user.id, email: user.email })

        return {
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            },
            token
        }
    }
    async signIn(dto: SignInDto) {
        //check if user exists
        const userExists = await this.prisma.user.findUnique({
            where: {
                email: dto.email
            }
        })

        if (!userExists) {
            throw new UnauthorizedException("Invalid Credentials")
        }

        //compare pasword
        const isPasswordValid = await bcrypt.compare(dto.password, userExists.password)

        if (!isPasswordValid) {
            throw new UnauthorizedException("Invalid Credentials")
        }

        //generate token
        const token = this.jwtService.sign({ usedId: userExists.id, email: userExists.email })

        return {
            user: {
                id: userExists.id,
                name: userExists.name,
                email: userExists.email
            },
            token
        }
    }
}
