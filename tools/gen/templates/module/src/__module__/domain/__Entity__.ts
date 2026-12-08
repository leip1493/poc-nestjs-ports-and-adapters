import { __Entity__Id } from './__Entity__Id';

export interface __Entity__Primitives {
  id: string;
}

export class __Entity__ {
  constructor(readonly id: __Entity__Id) {}

  /**
   * A brand-new __entity__. Rules or side effects that only apply on creation
   * (e.g. a domain event) belong here.
   */
  static create(params: __Entity__Primitives): __Entity__ {
    return __Entity__.fromPrimitives(params);
  }

  /** Rebuilds an existing __entity__, e.g. from the database. No side effects. */
  static fromPrimitives(data: __Entity__Primitives): __Entity__ {
    return new __Entity__(new __Entity__Id(data.id));
  }

  toPrimitives(): __Entity__Primitives {
    return {
      id: this.id.value,
    };
  }
}
