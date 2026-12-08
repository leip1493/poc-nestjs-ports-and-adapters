import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { __Entity__ } from '@/__module__/domain/__Entity__';
import { __Entity__Id } from '@/__module__/domain/__Entity__Id';
import { __Entity__Repository } from '@/__module__/domain/__Entity__Repository';
import { TypeOrm__Entity__ } from './typeorm/TypeOrm__Entity__';

@Injectable()
export class TypeOrm__Entity__Repository implements __Entity__Repository {
  constructor(
    @InjectRepository(TypeOrm__Entity__)
    private readonly repository: Repository<TypeOrm__Entity__>,
  ) {}

  async save(__entity_camel__: __Entity__): Promise<void> {
    await this.repository.save(
      this.repository.create(__entity_camel__.toPrimitives()),
    );
  }

  async getAll(): Promise<__Entity__[]> {
    const rows = await this.repository.find();
    return rows.map((row) => __Entity__.fromPrimitives(row));
  }

  async search(id: __Entity__Id): Promise<__Entity__ | null> {
    const row = await this.repository.findOneBy({ id: id.value });
    return row ? __Entity__.fromPrimitives(row) : null;
  }
}
