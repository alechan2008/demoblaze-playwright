export type OrderData = Readonly<{
  name: string;
  country: string;
  city: string;
  creditCard: string;
  month: string;
  year: string;
}>;

export const validOrderData: OrderData = {
  name: 'Alejandro Chan',
  country: 'Argentina',
  city: 'Tucuman',
  creditCard: '4111111111111111',
  month: '04',
  year: '2026',
};