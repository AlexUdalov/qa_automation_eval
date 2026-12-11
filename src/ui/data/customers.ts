export interface Customer {
  readonly firstName: string;
  readonly lastName: string;
  readonly postalCode: string;
}

export const customers = {
  default: { firstName: 'Ada', lastName: 'Lovelace', postalCode: '10115' },
} as const satisfies Record<string, Customer>;
