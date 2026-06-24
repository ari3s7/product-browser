import type { Request, Response } from "express";
import { prisma } from "../prisma/prisma";

export async function getProducts(req: Request, res: Response) {
  try {
    const category = req.query.category as string | undefined;

    const cursorCreatedAt = req.query.cursorCreatedAt as string | undefined;

    const cursorId = req.query.cursorId as string | undefined;

    const snapshotTime = req.query.snapshotTime as string | undefined;

    const andConditions: any[] = [];

    if (category) {
      andConditions.push({
        category,
      });
    }
    if (snapshotTime) {
      andConditions.push({
        updatedAt: {
          lte: new Date(snapshotTime),
        },
      });
    }
    if (cursorCreatedAt && cursorId) {
      andConditions.push({
        OR: [
          {
            createdAt: {
              lt: new Date(cursorCreatedAt),
            },
          },
          {
            createdAt: new Date(cursorCreatedAt),
            id: {
              lt: Number(cursorId),
            },
          },
        ],
      });
    }

    const products = await prisma.product.findMany({
      where: {
        AND: andConditions,

      },

      take: 20,

      orderBy: [
         { createdAt: "desc" },
        { id: "desc" },
      ],
    });

    const lastProduct = products[products.length - 1];

    const currentSnapshot = snapshotTime ?? new Date().toISOString();

    res.status(200).json({
      products,

      snapshotTime: currentSnapshot,

      nextCursor: lastProduct
        ? {
            createdAt: lastProduct.createdAt,
            id: lastProduct.id,
          }
        : null,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
}