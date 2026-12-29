import * as migration_20261228_231015_initial from './20261228_231015_initial';

export const migrations = [
  {
    up: migration_20261228_231015_initial.up,
    down: migration_20261228_231015_initial.down,
    name: '20261228_231015_initial'
  },
];
