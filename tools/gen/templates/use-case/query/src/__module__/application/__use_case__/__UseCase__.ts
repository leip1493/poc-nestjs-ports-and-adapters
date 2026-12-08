import { Injectable } from '@nestjs/common';
import { __Entity__Primitives } from '@/__module__/domain/__Entity__';
import { __Entity__Id } from '@/__module__/domain/__Entity__Id';
import { __Entity__NotFound } from '@/__module__/domain/__Entity__NotFound';
import { __Entity__Repository } from '@/__module__/domain/__Entity__Repository';
import { __UseCase__Request } from './__UseCase__Request';

@Injectable()
export class __UseCase__ {
  constructor(private readonly repository: __Entity__Repository) {}

  async execute(request: __UseCase__Request): Promise<__Entity__Primitives> {
    const id = new __Entity__Id(request.id);
    const __entity_camel__ = await this.repository.search(id);

    if (!__entity_camel__) throw new __Entity__NotFound(id);

    return __entity_camel__.toPrimitives();
  }
}
