import type { Product } from './types';

// This file is now used to upload initial data to Firestore, not to power the app directly.
export const mockProducts: Omit<Product, 'id'>[] = [
  {
    name: 'Neem Oil Concentrate',
    description: 'A powerful organic insecticide and fungicide derived from the neem tree. Safe for plants, pets, and humans.',
    price: 1200,
    type: 'organic',
    imageUrl: 'https://picsum.photos/seed/pesticide1/600/400',
    quantity: 100,
  },
  {
    name: 'Glyphosate Herbicide',
    description: 'A broad-spectrum systemic herbicide used to kill weeds, especially annual broadleaf weeds and grasses.',
    price: 2500,
    type: 'inorganic',
    imageUrl: 'https://picsum.photos/seed/pesticide2/600/400',
    quantity: 50,
  },
  {
    name: 'Spinosad Insecticide',
    description: 'Derived from a soil bacterium, effective against a wide variety of insects including caterpillars, thrips, and leafminers.',
    price: 1800,
    type: 'organic',
    imageUrl: 'https://picsum.photos/seed/pesticide3/600/400',
    quantity: 75,
  },
  {
    name: 'Copper Fungicide',
    description: 'An effective organic treatment for a wide range of fungal and bacterial diseases on vegetables, fruits, and flowers.',
    price: 950,
    type: 'organic',
    imageUrl: 'https://picsum.photos/seed/pesticide4/600/400',
    quantity: 120,
  },
  {
    name: 'Imidacloprid Insecticide',
    description: 'A systemic insecticide that acts on the central nervous system of insects. Highly effective against sucking insects.',
    price: 3100,
    type: 'inorganic',
    imageUrl: 'https://picsum.photos/seed/pesticide5/600/400',
    quantity: 40,
  },
  {
    name: 'Horticultural Oil',
    description: 'Highly refined mineral oil that controls a range of pests like aphids, mites, and scale insects by smothering them.',
    price: 800,
    type: 'organic',
    imageUrl: 'https://picsum.photos/seed/pesticide6/600/400',
    quantity: 200,
  },
  {
    name: 'Mancozeb Fungicide',
    description: 'A broad-spectrum contact fungicide used to protect a wide range of crops from various fungal diseases.',
    price: 2200,
    type: 'inorganic',
    imageUrl: 'https://picsum.photos/seed/pesticide7/600/400',
    quantity: 60,
  },
  {
    name: 'Bacillus Thuringiensis (BT)',
    description: 'A microbial insecticide used for the control of larval stages of lepidopteran insects like cabbage worms and tomato hornworms.',
    price: 1500,
    type: 'organic',
    imageUrl: 'https://picsum.photos/seed/pesticide8/600/400',
    quantity: 90,
  },
];
