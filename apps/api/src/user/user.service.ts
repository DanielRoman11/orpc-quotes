import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async findOrCreateUser(name: string, email?: string, picture?: string): Promise<User> {
    if (!email) {
      throw new Error('Email is required to find or create user');
    }
    
    // First try to find by email (more reliable unique identifier)
    let user = await this.userRepository.findOne({ where: { email } });
    
    if (!user) {
      // If not found by email, try by name as fallback
      user = await this.userRepository.findOne({ where: { name } });
    }
    
    if (!user) {
      user = this.userRepository.create({
        name,
        email,
        picture: picture ?? null,
      });
      await this.userRepository.save(user);
    } else {
      // Update existing user info if needed
      let needsUpdate = false;
      if (user.name !== name) {
        user.name = name;
        needsUpdate = true;
      }
      if (picture && user.picture !== picture) {
        user.picture = picture;
        needsUpdate = true;
      }
      if (needsUpdate) {
        await this.userRepository.save(user);
      }
    }
    
    return user;
  }

  async findOne(id: number) {
    return this.userRepository.findOne({ where: { id } });
  }

  async findByName(name: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { name } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  async findAll(search?: string): Promise<User[]> {
    if (search) {
      return this.userRepository.find({
        where: [
          { name: Like(`%${search}%`) },
          { email: Like(`%${search}%`) }
        ],
        order: { name: 'ASC' }
      });
    }
    
    return this.userRepository.find({ order: { name: 'ASC' } });
  }
}
