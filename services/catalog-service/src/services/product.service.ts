import { Prisma } from "../generated/prisma/index.js";

import { prisma } from "../lib/prisma.js";

import { CATEGORY_AFFINITY_GRAPH } from "../config/category-affinity.js";

function getQueryString(value: unknown): string | undefined {
  return typeof value === "string" ? value.trim() : undefined;
}

function getSearchTokens(value: string): Set<string> {
  return new Set(
    value
      .toLocaleLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter((token) => token.length > 2),
  );
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

export async function getProducts(query: {
  category?: unknown;
  search?: unknown;
  sortBy?: unknown;
  page?: unknown;
  limit?: unknown;
}) {
  const category = getQueryString(query.category);
  const search = getQueryString(query.search);
  const sortBy = getQueryString(query.sortBy);

  const where: Prisma.ProductWhereInput = {};

  if (category && category !== "All" && category !== "all") {
    where.category = category;
  }

  if (search) {
    where.OR = [
      {
        title: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        code: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        description: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        fullDescription: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        category: {
          contains: search,
          mode: "insensitive",
        },
      },
    ];
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    sortBy === "price-asc"
      ? { price: "asc" }
      : sortBy === "price-desc"
        ? { price: "desc" }
        : { createdAt: "desc" };

  const page = Number(query.page);
  const limit = Number(query.limit);

  const usePagination =
    Number.isInteger(page) &&
    page > 0 &&
    Number.isInteger(limit) &&
    limit > 0 &&
    limit <= 100;

  const [products, count] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      orderBy,
      ...(usePagination
        ? {
            skip: (page - 1) * limit,
            take: limit,
          }
        : {}),
    }),

    prisma.product.count({ where }),
  ]);

  return {
    success: true,
    count,
    data: products,

    ...(usePagination && {
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    }),
  };
}

export async function getProductByCode(codeOrId: string) {
  return prisma.product.findFirst({
    where: {
      OR: [{ code: codeOrId }, { id: codeOrId }],
    },
  });
}

export async function createProduct(data: Prisma.ProductCreateInput) {
  return prisma.product.create({
    data,
  });
}

export async function updateProduct(
  id: string,
  data: Prisma.ProductUpdateInput,
) {
  return prisma.product.update({
    where: { id },
    data,
  });
}

export async function deleteProduct(id: string) {
  return prisma.product.delete({
    where: { id },
  });
}

export async function getRelatedProducts(codeOrId: string) {
  const currentProduct = await prisma.product.findFirst({
    where: {
      OR: [{ code: codeOrId }, { id: codeOrId }],
    },
  });

  if (!currentProduct) return null;

  const candidates = await prisma.product.findMany({
    where: {
      id: { not: currentProduct.id },
      quantity: { gt: 0 },
    },
  });

  const currentTokens = getSearchTokens(
    `${currentProduct.title} ${currentProduct.description}`,
  );

  const relatedCategories =
    CATEGORY_AFFINITY_GRAPH[currentProduct.category.trim()] ?? [];

  const scored = candidates
    .map((product) => {
      const tokens = getSearchTokens(`${product.title} ${product.description}`);

      const overlap = [...currentTokens].filter((token) =>
        tokens.has(token),
      ).length;

      const sameCategory =
        product.category.trim() === currentProduct.category.trim();

      const affinity = relatedCategories.includes(product.category.trim());

      const score = (sameCategory ? 5 : 0) + (affinity ? 2 : 0) + overlap;

      return { product, score, sameCategory, affinity };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const selected = new Map<string, (typeof candidates)[number]>();

  for (const item of scored.slice(0, 3)) {
    selected.set(item.product.id, item.product);
  }

  const exploration = shuffle(
    scored
      .filter((item) => item.affinity && !selected.has(item.product.id))
      .map((item) => item.product),
  );

  for (const product of exploration.slice(0, 2)) {
    selected.set(product.id, product);
  }

  const remaining = shuffle(
    candidates.filter((product) => !selected.has(product.id)),
  );

  for (const product of remaining) {
    if (selected.size >= 4) break;

    selected.set(product.id, product);
  }

  return [...selected.values()].slice(0, 4);
}

export async function getDiscoverProducts(code: string) {
  const currentProduct = await prisma.product.findUnique({
    where: { code },
    select: {
      id: true,
      category: true,
    },
  });

  if (!currentProduct) return null;

  const relatedCategories =
    CATEGORY_AFFINITY_GRAPH[currentProduct.category.trim()] ?? [];

  const candidates = await prisma.product.findMany({
    where: {
      id: { not: currentProduct.id },
      quantity: { gt: 0 },
    },
  });

  const affinityProducts = shuffle(
    candidates.filter((product) =>
      relatedCategories.includes(product.category.trim()),
    ),
  );

  const otherCategories = shuffle(
    candidates.filter(
      (product) =>
        product.category.trim() !== currentProduct.category.trim() &&
        !relatedCategories.includes(product.category.trim()),
    ),
  );

  const sameCategory = shuffle(
    candidates.filter(
      (product) => product.category.trim() === currentProduct.category.trim(),
    ),
  );

  const selected = [
    ...affinityProducts.slice(0, 6),
    ...otherCategories.slice(
      0,
      Math.max(0, 8 - Math.min(6, affinityProducts.length)),
    ),
  ];

  const used = new Set(selected.map((product) => product.id));

  if (selected.length < 8) {
    for (const product of [...sameCategory, ...candidates]) {
      if (selected.length >= 8) break;

      if (!used.has(product.id)) {
        selected.push(product);
        used.add(product.id);
      }
    }
  }

  return shuffle(selected.slice(0, 8));
}
