import { Injectable } from '@nestjs/common';
import { __Entity__ } from '@/__module__/domain/__Entity__';
import { __Entity__Repository } from '@/__module__/domain/__Entity__Repository';
import { __UseCase__Request } from './__UseCase__Request';

@Injectable()
export class __UseCase__ {
  constructor(private readonly repository: __Entity__Repository) {}

  async execute(request: __UseCase__Request): Promise<void> {
    const __entity_camel__ = __Entity__.create(request);
    await this.repository.save(__entity_camel__);
  }
}
