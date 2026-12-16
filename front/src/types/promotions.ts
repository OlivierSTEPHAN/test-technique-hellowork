export type Promotion = {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  action?:
    | { kind: 'external'; label: string; href: string }
    | { kind: 'donation'; label: string; confirmation: string };
};
