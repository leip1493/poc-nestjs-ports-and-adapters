import { mock } from 'jest-mock-extended';
import { __Entity__Repository } from '@/__module__/domain/__Entity__Repository';
import { __Entity__NotFound } from '@/__module__/domain/__Entity__NotFound';
import { __UseCase__ } from '@/__module__/application/__use_case__/__UseCase__';
import { __Entity__IdMother } from '@test/__module__/domain/__Entity__IdMother';
import { __Entity__Mother } from '@test/__module__/domain/__Entity__Mother';

describe('__UseCase__', () => {
  it('returns the found __entity__ as primitives', async () => {
    const repository = mock<__Entity__Repository>();
    const __entity_camel__ = __Entity__Mother.create();
    repository.search.mockResolvedValue(__entity_camel__);
    const useCase = new __UseCase__(repository);

    await expect(
      useCase.execute({ id: __entity_camel__.id.value }),
    ).resolves.toEqual(__entity_camel__.toPrimitives());
  });

  it('throws when the __entity__ does not exist', async () => {
    const repository = mock<__Entity__Repository>();
    repository.search.mockResolvedValue(null);
    const useCase = new __UseCase__(repository);

    await expect(
      useCase.execute({ id: __Entity__IdMother.create().value }),
    ).rejects.toBeInstanceOf(__Entity__NotFound);
  });

  it('rejects an invalid id before querying', async () => {
    const repository = mock<__Entity__Repository>();
    const useCase = new __UseCase__(repository);

    await expect(useCase.execute({ id: 'invalid' })).rejects.toThrow();
    expect(repository.search).not.toHaveBeenCalled();
  });
});
