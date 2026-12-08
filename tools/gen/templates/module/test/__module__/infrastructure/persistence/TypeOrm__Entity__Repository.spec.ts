import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SqliteTypeormClient } from '@/shared/infrastructure/persistence/typeorm/SqliteTypeormClient';
import { TypeOrm__Entity__Repository } from '@/__module__/infrastructure/persistence/TypeOrm__Entity__Repository';
import { TypeOrm__Entity__ } from '@/__module__/infrastructure/persistence/typeorm/TypeOrm__Entity__';
import { __Entity__IdMother } from '@test/__module__/domain/__Entity__IdMother';
import { __Entity__Mother } from '@test/__module__/domain/__Entity__Mother';

// Integration test: the adapter against a real (in-memory) database.
describe('TypeOrm__Entity__Repository', () => {
  let module: TestingModule;
  let repository: TypeOrm__Entity__Repository;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [
        SqliteTypeormClient.create(),
        TypeOrmModule.forFeature([TypeOrm__Entity__]),
      ],
      providers: [TypeOrm__Entity__Repository],
    }).compile();

    repository = module.get(TypeOrm__Entity__Repository);
  });

  afterEach(async () => {
    await module.close();
  });

  it('returns an empty list when there are no records', async () => {
    await expect(repository.getAll()).resolves.toEqual([]);
  });

  it('returns the saved records as domain entities', async () => {
    const entities = [__Entity__Mother.create(), __Entity__Mother.create()];

    for (const __entity_camel__ of entities) {
      await repository.save(__entity_camel__);
    }

    const saved = await repository.getAll();
    expect(saved).toHaveLength(2);
    expect(saved).toEqual(expect.arrayContaining(entities));
  });

  it('finds a saved record by id', async () => {
    const __entity_camel__ = __Entity__Mother.create();
    await repository.save(__entity_camel__);

    await expect(repository.search(__entity_camel__.id)).resolves.toEqual(
      __entity_camel__,
    );
  });

  it('returns null when searching for a record that does not exist', async () => {
    await expect(
      repository.search(__Entity__IdMother.create()),
    ).resolves.toBeNull();
  });
});
