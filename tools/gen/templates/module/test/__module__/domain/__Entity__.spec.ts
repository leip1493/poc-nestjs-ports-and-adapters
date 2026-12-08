import { InvalidArgument } from '@/shared/domain/exceptions/InvalidArgument';
import { __Entity__ } from '@/__module__/domain/__Entity__';
import { __Entity__Mother } from '@test/__module__/domain/__Entity__Mother';

describe('__Entity__', () => {
  it('creates a __entity__ from valid data', () => {
    const primitives = __Entity__Mother.create().toPrimitives();

    expect(__Entity__.create(primitives).toPrimitives()).toEqual(primitives);
  });

  it('rebuilds the same __entity__ from its primitives', () => {
    const __entity_camel__ = __Entity__Mother.create();

    expect(__Entity__.fromPrimitives(__entity_camel__.toPrimitives())).toEqual(
      __entity_camel__,
    );
  });

  it('does not create a __entity__ with an invalid id', () => {
    expect(() => __Entity__.create({ id: 'invalid' })).toThrow(InvalidArgument);
  });
});
