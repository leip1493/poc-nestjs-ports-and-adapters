import { Uuid } from '@/shared/domain/value-objects/Uuid';

export class __Entity__Id extends Uuid {
  constructor(readonly value: string) {
    super(value);
  }
}
