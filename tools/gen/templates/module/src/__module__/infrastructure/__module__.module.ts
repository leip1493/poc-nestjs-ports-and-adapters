import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { __Entity__Repository } from '@/__module__/domain/__Entity__Repository';
import { TypeOrm__Entity__Repository } from './persistence/TypeOrm__Entity__Repository';
import { TypeOrm__Entity__ } from './persistence/typeorm/TypeOrm__Entity__';
import { __Entity__Controller } from './__entity_kebab__.controller';

@Module({
  imports: [TypeOrmModule.forFeature([TypeOrm__Entity__])],
  controllers: [__Entity__Controller],
  providers: [
    {
      provide: __Entity__Repository,
      useClass: TypeOrm__Entity__Repository,
    },
  ],
})
export class __Entity__Module {}
