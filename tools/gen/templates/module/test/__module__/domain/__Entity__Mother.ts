import {
  __Entity__,
  __Entity__Primitives,
} from '@/__module__/domain/__Entity__';
import { __Entity__IdMother } from './__Entity__IdMother';

export class __Entity__Mother {
  static create(params?: Partial<__Entity__Primitives>): __Entity__ {
    return __Entity__.fromPrimitives({
      id: __Entity__IdMother.create().value,
      ...params,
    });
  }
}
