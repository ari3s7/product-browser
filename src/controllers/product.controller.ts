import type{ Request, Response } from "express";
import { prisma } from "../prisma/prisma";

export async function getProducts(req: Request, res: Response) {
  try {
    const category = req.query.category as string | undefined;

    const products = await prisma.product.findMany({
      where: category
        ? {
            category,
          }
        : {},

      take: 20,

      orderBy: [
        { createdAt: "desc" },
        { id: "desc" },
      ],
    });

    res.status(200).json(products);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
}