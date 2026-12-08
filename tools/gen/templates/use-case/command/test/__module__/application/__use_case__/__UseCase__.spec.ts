import { mock } from 'jest-mock-extended';
import { __Entity__ } from '@/__module__/domain/__Entity__';
import { __Entity__Repository } from '@/__module__/domain/__Entity__Repository';
import { __UseCase__ } from '@/__module__/application/__use_case__/__UseCase__';
import { __Entity__Mother } from '@test/__module__/domain/__Entity__Mother';

describe('__UseCase__', () => {
  it('saves a new __entity__', async () => {
    const repository = mock<__Entity__Repository>();
    const useCase = new __UseCase__(repository);
    const primitives = __Entity__Mother.create().toPrimitives();

    await useCase.execute(primitives);

    expect(repository.save).toHaveBeenCalledWith(__Entity__.create(primitives));
  });

  it('does not save when the request is invalid', async () => {
    const repository = mock<__Entity__Repository>();
    const useCase = new __UseCase__(repository);

    await expect(useCase.execute({ id: 'invalid' })).rejects.toThrow();
    expect(repository.save).not.toHaveBeenCalled();
  });
});
