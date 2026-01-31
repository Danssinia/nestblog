import { ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdatePostDto } from './dto/update-post.dto';

@Injectable()
export class PostsService {
    constructor(private prisma: PrismaService) { }
    //new post
    async create(userId: number, dto: CreatePostDto) {
        return this.prisma.post.create({
            data: {
                title: dto.title,
                content: dto.content,
                published: dto.published || false,
                authorId: userId
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        })
    }
    async findAllPublished() {
        const publishedPosts = this.prisma.post.findMany({
            where: {
                published: true
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        })

        //checking if there are no published posts
        if (!publishedPosts) {
            return "No published posts found"
        }

        return publishedPosts
    }

    ///find posts of the current user
    async findMyPosts(userId: number) {
        return this.prisma.post.findMany({
            where: {
                authorId: userId
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        })
    }

    //find a single post
    async findOne(id: number) {
        const post = await this.prisma.post.findUnique({
            where: {
                id
            },
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        })

        if (!post) {
            throw new NotFoundException(`Post with id ${id} not found`)
        }

        return post;
    }

    //update a post
    async updatePost(id: number, userId: number, dto: UpdatePostDto) {
        const postExists = await this.prisma.post.findUnique({
            where: {
                id
            }
        })

        if (!postExists) {
            throw new NotFoundException(`Post with id ${id} not found`)
        }
        //check is the user is thw author of the post
        if (postExists.authorId !== userId) {
            throw new UnauthorizedException()
        }
        return this.prisma.post.update({
            where: { id },
            data: dto,
            include: {
                author: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        })
    }

    //delet a post (soft delete)

    async delete(id: number, userId: number) {
        //check whether the post exists
        const postExists = await this.prisma.post.findUnique({
            where: { id }
        })

        if (!postExists) {
            throw new NotFoundException(`post with id ${id} not found`)
        }

        //check if the user is the author 
        if (postExists.authorId !== userId) {
            throw new ForbiddenException('you can only delete your own posts')
        }

        return this.prisma.post.delete({
            where: { id }
        })
    }
}
