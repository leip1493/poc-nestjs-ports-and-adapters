import { __Entity__Id } from '@/__module__/domain/__Entity__Id';

export class __Entity__IdMother {
  static create(value?: string): __Entity__Id {
    return new __Entity__Id(value ?? __Entity__Id.random().value);
  }
}
