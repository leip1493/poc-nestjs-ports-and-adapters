import { NotFound } from '@/shared/domain/exceptions/NotFound';
import { __Entity__Id } from './__Entity__Id';

export class __Entity__NotFound extends NotFound {
  constructor(id: __Entity__Id) {
    super(`__Entity__ <${id.value}> not found`);
  }
}
