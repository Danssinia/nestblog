import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Request, UseGuards } from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { JwtAuthGuard } from 'src/auth/guard/jwt-auth.guard';
import { UpdatePostDto } from './dto/update-post.dto';

@Controller('posts')
export class PostsController {
    constructor(private postService: PostsService) { }
    //new post
    @UseGuards(JwtAuthGuard)
    @Post()
    create(@Request() req, @Body() createPostDto: CreatePostDto) {
        return this.postService.create(req.user.id, createPostDto)
    }

    //get all the posts
    @Get()
    findAll() {
        return this.postService.findAllPublished()
    }

    //get the posts of the current user
    @UseGuards(JwtAuthGuard)
    @Get('my-posts')
    findMyPosts(@Request() req) {
        return this.postService.findMyPosts(req.user.id)
    }

    //get a single post
    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.postService.findOne(id)
    }

    //update a post
    @UseGuards(JwtAuthGuard)
    @Patch(':id')
    update(@Param('id', ParseIntPipe) id: number, @Request() req, @Body() updatePostDto: UpdatePostDto) {
        return this.postService.updatePost(id, req.user.id, updatePostDto)
    }

    //delete a post (soft delete)
    @UseGuards(JwtAuthGuard)
    @Delete(':id')
    delete(@Param('id', ParseIntPipe) id: number, @Request() req) {
        return this.postService.delete(id, req.user.id)
    }
}
