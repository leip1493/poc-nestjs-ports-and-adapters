import { __Entity__ } from './__Entity__';
import { __Entity__Id } from './__Entity__Id';

export abstract class __Entity__Repository {
  abstract save(__entity_camel__: __Entity__): Promise<void>;
  abstract getAll(): Promise<__Entity__[]>;
  abstract search(id: __Entity__Id): Promise<__Entity__ | null>;
}
