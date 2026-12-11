// Amplify Gen 2 Data — DynamoDB models (target deploy; local build uses same schema in src/core.js)
import { type ClientSchema, a, defineData } from '@aws-amplify/backend';
const schema = a.schema({
  Product: a.model({
    name: a.string().required(),
    price: a.float().required(),
    stock: a.integer().required(),
    lowStockAt: a.integer().default(5),
    desc: a.string(),
    photoKey: a.string(),
  }).authorization((allow) => [allow.owner(), allow.publicApiKey().to(['read'])]),
  Order: a.model({
    customerName: a.string().required(),
    items: a.json().required(), // [{productId, name, price, qty}]
    total: a.float().required(),
    status: a.enum(['Baru', 'Disiapkan', 'Selesai']),
  }).authorization((allow) => [allow.owner(), allow.publicApiKey().to(['create', 'read'])]),
});
export type Schema = ClientSchema<typeof schema>;
export const data = defineData({ schema });
