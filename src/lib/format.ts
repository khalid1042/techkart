// Show prices in Pakistani rupees, for example: Rs 12,499
export function formatPrice(value: number) {
  return `Rs ${new Intl.NumberFormat("en-PK").format(value)}`;
}

export type ProductView = {
  id: string;
  title: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  imageUrl: string;
  ownerId: string;
  ownerName: string;
};
