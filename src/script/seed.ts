import { faker } from "@faker-js/faker";
import crypto from "crypto";
import { prisma } from "../prisma/prisma";

const categories = [
  "electronics",
  "books",
  "fashion",
  "gaming",
  "sports",
  "furniture"
];

const TOTAL_PRODUCTS = 200000;
const BATCH_SIZE = 5000;

function generateProduct() {
  return {
    uniqueId: crypto.randomUUID(),
   name: faker.commerce.productName(),
   category: faker.helpers.arrayElement(categories),
   price: faker.number.float({
    min: 100,
    max: 100000,
    fractionDigits: 2,
   }),
   createdAt: faker.date.recent({days: 365,}),
   updatedAt: faker.date.recent({days: 30,}),
}
}

async function seed() {
  const batches = TOTAL_PRODUCTS / BATCH_SIZE;

  for (let batch = 0; batch < batches; batch++) {
    const products = Array.from(
      { length: BATCH_SIZE },
      () => generateProduct()
    );

    await prisma.product.createMany({
      data: products,
    });

    console.log(
      `Inserted ${(batch + 1) * BATCH_SIZE}/${TOTAL_PRODUCTS}`
    );
  }
}
seed()
  .catch((err) => {
    console.error(err);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });