export class StorageUnavailableError extends Error {
  constructor(cause: unknown) {
    super('Le stockage des offres est indisponible.', { cause });
    this.name = 'StorageUnavailableError';
  }
}
