import clone from 'lodash/clone';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DiscordServer } from '@entities/discordServer';
import { CreateDiscordServerDto, UpdateDiscordServerDto } from './dto';

@Injectable()
export class DiscordServersService {
  constructor(
    @InjectRepository(DiscordServer)
    private repository: Repository<DiscordServer>,
  ) {}

  public getAll() {
    return this.repository.find();
  }

  public async getById(id: number) {
    return this.repository.findOneBy({ id });
  }

  public create(data: CreateDiscordServerDto) {
    return this.repository.save(data);
  }

  public update(id: number, data: UpdateDiscordServerDto) {
    return this.repository.save(Object.assign(clone(data), { id }));
  }

  public async delete(id: number): Promise<void> {
    await this.repository.delete(id);
  }
}
