import { SITE_URL } from "@/lib/site";
import {
  localAddCartLines,
  localCollections,
  localCollectionsWithProducts,
  localCreateCart,
  localGetCart,
  localProductByHandle,
  localProducts,
  localRemoveCartLines,
  localUpdateCartLines,
  localUpdateCartNote,
} from "./shopify-fallback";

const SHOPIFY_DOMAIN = import.meta.env.VITE_SHOPIFY_DOMAIN;
const SHOPIFY_STOREFRONT_TOKEN = import.meta.env.VITE_SHOPIFY_STOREFRONT_TOKEN;
const API_VERSION = "2024-01";

/** True when real Shopify Storefront credentials are configured. */
export const shopifyConfigured = Boolean(SHOPIFY_DOMAIN && SHOPIFY_STOREFRONT_TOKEN);

const STOREFRONT_API_URL = `https://${SHOPIFY_DOMAIN}/api/${API_VERSION}/graphql.json`;

export async function shopifyFetch<T = unknown>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  if (!SHOPIFY_DOMAIN || !SHOPIFY_STOREFRONT_TOKEN) {
    throw new Error(
      "Missing Shopify environment variables. Set VITE_SHOPIFY_DOMAIN and VITE_SHOPIFY_STOREFRONT_TOKEN.",
    );
  }

  const res = await fetch(STOREFRONT_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": SHOPIFY_STOREFRONT_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    throw new Error(`Shopify API error: ${res.status} ${res.statusText}`);
  }

  const json = await res.json();

  if (json.errors) {
    throw new Error(`Shopify GraphQL error: ${json.errors[0]?.message}`);
  }

  return json.data as T;
}

export type ShopifyImage = {
  url: string;
  altText: string | null;
  width: number;
  height: number;
};

export type ShopifyPriceRange = {
  minVariantPrice: { amount: string; currencyCode: string };
  maxVariantPrice: { amount: string; currencyCode: string };
};

export type ShopifyProductOption = {
  name: string;
  values: string[];
};

export type ShopifyVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  price: { amount: string; currencyCode: string };
  compareAtPrice: { amount: string; currencyCode: string } | null;
  selectedOptions: { name: string; value: string }[];
  image: ShopifyImage | null;
};

export type ShopifyProductMedia = {
  mediaContentType: "IMAGE" | "VIDEO" | string;
  alt: string | null;
  image?: ShopifyImage | null;
  previewImage?: ShopifyImage | null;
  sources?: { url: string; mimeType: string; format: string }[];
};

export type ShopifyProduct = {
  id: string;
  handle: string;
  title: string;
  description: string;
  descriptionHtml: string;
  tags: string[];
  productType: string;
  priceRange: ShopifyPriceRange;
  images: { edges: { node: ShopifyImage }[] };
  media?: { edges: { node: ShopifyProductMedia }[] };
  variants: { edges: { node: ShopifyVariant }[] };
  options: ShopifyProductOption[];
};

export type ShopifyCartLine = {
  id: string;
  quantity: number;
  merchandise: {
    id: string;
    title: string;
    price: { amount: string; currencyCode: string };
    product: {
      id: string;
      title: string;
      handle: string;
      images: { edges: { node: ShopifyImage }[] };
    };
    selectedOptions: { name: string; value: string }[];
  };
};

export type ShopifyCart = {
  id: string;
  checkoutUrl: string;
  note: string | null;
  totalQuantity: number;
  cost: {
    totalAmount: { amount: string; currencyCode: string };
    subtotalAmount: { amount: string; currencyCode: string };
  };
  lines: { edges: { node: ShopifyCartLine }[] };
};

const PRODUCT_FRAGMENT = `
  fragment ProductFragment on Product {
    id
    handle
    title
    description
    descriptionHtml
    tags
    productType
    priceRange {
      minVariantPrice { amount currencyCode }
      maxVariantPrice { amount currencyCode }
    }
    images(first: 10) {
      edges { node { url altText width height } }
    }
    media(first: 20) {
      edges {
        node {
          mediaContentType
          alt
          ... on MediaImage { image { url altText width height } }
          ... on Video {
            sources { url mimeType format }
            previewImage { url altText width height }
          }
        }
      }
    }
    options { name values }
    variants(first: 250) {
      edges {
        node {
          id
          title
          availableForSale
          price { amount currencyCode }
          compareAtPrice { amount currencyCode }
          selectedOptions { name value }
           image { url altText width height }
        }
      }
    }
  }
`;

const CART_FRAGMENT = `
  fragment CartFragment on Cart {
    id
    checkoutUrl
    note
    totalQuantity
    cost {
      totalAmount { amount currencyCode }
      subtotalAmount { amount currencyCode }
    }
    lines(first: 50) {
      edges {
        node {
          id
          quantity
          merchandise {
            ... on ProductVariant {
              id
              title
              price { amount currencyCode }
              product {
                id
                title
                handle
                images(first: 1) {
                  edges { node { url altText width height } }
                }
              }
              selectedOptions { name value }
            }
          }
        }
      }
    }
  }
`;

export async function getProducts(first = 20): Promise<ShopifyProduct[]> {
  if (!shopifyConfigured) return localProducts(first);

  const query = `
    ${PRODUCT_FRAGMENT}
    query GetProducts($first: Int!) {
      products(first: $first, sortKey: CREATED_AT) {
        edges { node { ...ProductFragment } }
      }
    }
  `;

  const data = await shopifyFetch<{
    products: { edges: { node: ShopifyProduct }[] };
  }>(query, { first });

  return data.products.edges.map((e) => e.node);
}

export async function getProductByHandle(handle: string): Promise<ShopifyProduct | null> {
  if (!shopifyConfigured) return localProductByHandle(handle);

  const query = `
    ${PRODUCT_FRAGMENT}
    query GetProduct($handle: String!) {
      product(handle: $handle) {
        ...ProductFragment
      }
    }
  `;

  const data = await shopifyFetch<{ product: ShopifyProduct | null }>(query, { handle });
  return data.product;
}

export async function getCollectionProducts(handle: string, first = 20): Promise<ShopifyProduct[]> {
  const query = `
    ${PRODUCT_FRAGMENT}
    query GetCollection($handle: String!, $first: Int!) {
      collection(handle: $handle) {
        products(first: $first) {
          edges { node { ...ProductFragment } }
        }
      }
    }
  `;

  const data = await shopifyFetch<{
    collection: { products: { edges: { node: ShopifyProduct }[] } } | null;
  }>(query, { handle, first });

  return data.collection?.products.edges.map((e) => e.node) ?? [];
}

export type ShopifyCollection = {
  id: string;
  handle: string;
  title: string;
  description: string;
  image?: ShopifyImage | null;
};

export type ShopifyCollectionWithProducts = ShopifyCollection & {
  products: ShopifyProduct[];
};

export async function getCollectionsWithProducts(
  first = 10,
  productsFirst = 50,
): Promise<ShopifyCollectionWithProducts[]> {
  if (!shopifyConfigured) return localCollectionsWithProducts(first, productsFirst);

  const query = `
    ${PRODUCT_FRAGMENT}
    query GetCollectionsWithProducts($first: Int!, $productsFirst: Int!) {
      collections(first: $first) {
        edges {
          node {
            id
            handle
            title
            description
            image { url altText width height }
            products(first: $productsFirst) {
              edges { node { ...ProductFragment } }
            }
          }
        }
      }
    }
  `;

  const data = await shopifyFetch<{
    collections: {
      edges: {
        node: ShopifyCollection & {
          products: { edges: { node: ShopifyProduct }[] };
        };
      }[];
    };
  }>(query, { first, productsFirst });

  return data.collections.edges.map(({ node }) => ({
    ...node,
    products: node.products.edges.map(({ node: product }) => product),
  }));
}

export async function getCollections(first = 10): Promise<ShopifyCollection[]> {
  if (!shopifyConfigured) return localCollections(first);

  const query = `
    query GetCollections($first: Int!) {
      collections(first: $first) {
        edges {
          node {
            id
            handle
            title
            description
            image { url altText width height }
          }
        }
      }
    }
  `;

  const data = await shopifyFetch<{ collections: { edges: { node: ShopifyCollection }[] } }>(
    query,
    { first },
  );

  return data.collections.edges.map((e) => e.node);
}

export async function getCollection(handle: string): Promise<ShopifyCollection | null> {
  if (!shopifyConfigured) return null;

  const query = `
    query GetCollectionMeta($handle: String!) {
      collection(handle: $handle) {
        id
        handle
        title
        description
        image { url altText width height }
      }
    }
  `;

  const data = await shopifyFetch<{ collection: ShopifyCollection | null }>(query, { handle });
  return data.collection;
}

export async function createCart(
  lines?: { merchandiseId: string; quantity: number }[],
): Promise<ShopifyCart> {
  if (!shopifyConfigured) return localCreateCart(lines);

  const query = `
    ${CART_FRAGMENT}
    mutation CreateCart($lines: [CartLineInput!]) {
      cartCreate(input: { lines: $lines }) {
        cart { ...CartFragment }
        userErrors { field message }
      }
    }
  `;

  const data = await shopifyFetch<{
    cartCreate: {
      cart: ShopifyCart;
      userErrors: { field: string; message: string }[];
    };
  }>(query, { lines: lines ?? [] });

  if (data.cartCreate.userErrors.length > 0) {
    throw new Error(data.cartCreate.userErrors[0].message);
  }

  return data.cartCreate.cart;
}

export async function getCart(cartId: string): Promise<ShopifyCart | null> {
  if (!shopifyConfigured) return localGetCart(cartId);

  const query = `
    ${CART_FRAGMENT}
    query GetCart($cartId: ID!) {
      cart(id: $cartId) { ...CartFragment }
    }
  `;

  const data = await shopifyFetch<{ cart: ShopifyCart | null }>(query, { cartId });
  return data.cart;
}

export async function addCartLines(
  cartId: string,
  lines: { merchandiseId: string; quantity: number }[],
): Promise<ShopifyCart> {
  if (!shopifyConfigured) return localAddCartLines(cartId, lines);

  const query = `
    ${CART_FRAGMENT}
    mutation AddCartLines($cartId: ID!, $lines: [CartLineInput!]!) {
      cartLinesAdd(cartId: $cartId, lines: $lines) {
        cart { ...CartFragment }
        userErrors { field message }
      }
    }
  `;

  const data = await shopifyFetch<{
    cartLinesAdd: {
      cart: ShopifyCart;
      userErrors: { field: string; message: string }[];
    };
  }>(query, { cartId, lines });

  if (data.cartLinesAdd.userErrors.length > 0) {
    throw new Error(data.cartLinesAdd.userErrors[0].message);
  }

  return data.cartLinesAdd.cart;
}

export async function updateCartLines(
  cartId: string,
  lines: { id: string; quantity: number }[],
): Promise<ShopifyCart> {
  if (!shopifyConfigured) return localUpdateCartLines(cartId, lines);

  const query = `
    ${CART_FRAGMENT}
    mutation UpdateCartLines($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
      cartLinesUpdate(cartId: $cartId, lines: $lines) {
        cart { ...CartFragment }
        userErrors { field message }
      }
    }
  `;

  const data = await shopifyFetch<{
    cartLinesUpdate: {
      cart: ShopifyCart;
      userErrors: { field: string; message: string }[];
    };
  }>(query, { cartId, lines });

  if (data.cartLinesUpdate.userErrors.length > 0) {
    throw new Error(data.cartLinesUpdate.userErrors[0].message);
  }

  return data.cartLinesUpdate.cart;
}

export async function removeCartLines(cartId: string, lineIds: string[]): Promise<ShopifyCart> {
  if (!shopifyConfigured) return localRemoveCartLines(cartId, lineIds);

  const query = `
    ${CART_FRAGMENT}
    mutation RemoveCartLines($cartId: ID!, $lineIds: [ID!]!) {
      cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
        cart { ...CartFragment }
        userErrors { field message }
      }
    }
  `;

  const data = await shopifyFetch<{
    cartLinesRemove: {
      cart: ShopifyCart;
      userErrors: { field: string; message: string }[];
    };
  }>(query, { cartId, lineIds });

  if (data.cartLinesRemove.userErrors.length > 0) {
    throw new Error(data.cartLinesRemove.userErrors[0].message);
  }

  return data.cartLinesRemove.cart;
}

export async function updateCartNote(cartId: string, note: string): Promise<ShopifyCart> {
  if (!shopifyConfigured) return localUpdateCartNote(cartId, note);

  const query = `
    ${CART_FRAGMENT}
    mutation UpdateCartNote($cartId: ID!, $note: String!) {
      cartNoteUpdate(cartId: $cartId, note: $note) {
        cart { ...CartFragment }
        userErrors { field message }
      }
    }
  `;

  const data = await shopifyFetch<{
    cartNoteUpdate: {
      cart: ShopifyCart;
      userErrors: { field: string; message: string }[];
    };
  }>(query, { cartId, note });

  if (data.cartNoteUpdate.userErrors.length > 0) {
    throw new Error(data.cartNoteUpdate.userErrors[0].message);
  }

  return data.cartNoteUpdate.cart;
}

/**
 * Set the cart's return URL via two mechanisms:
 * 1. A cart attribute `_return_url` (readable by Shopify apps / checkout UI extensions).
 * 2. `buyerIdentity` is intentionally NOT used here as it requires customer tokens.
 *
 * The primary redirect mechanism is the `return_to` query param appended to
 * `checkoutUrl` in `buildCheckoutUrl()` inside shopify-cart.ts.
 */
export async function setCartReturnUrl(cartId: string): Promise<void> {
  if (!shopifyConfigured) return;

  const query = `
    mutation SetCartAttributes($cartId: ID!, $attributes: [AttributeInput!]!) {
      cartAttributesUpdate(cartId: $cartId, attributes: $attributes) {
        cart { id }
        userErrors { field message }
      }
    }
  `;

  try {
    await shopifyFetch(query, {
      cartId,
      attributes: [{ key: "_return_url", value: SITE_URL }],
    });
  } catch (err) {
    // Non-fatal — the return_to query param on checkoutUrl is the primary mechanism
    console.warn("[shopify] Could not set cart return URL attribute:", err);
  }
}

/**
 * Safely parse a Shopify price amount string to a float.
 * Returns 0 only if the string is genuinely "0.00", not if it is undefined/null.
 * Callers should check for 0 and treat it as a signal of bad data when the
 * product is known to be paid.
 */
export function parsePrice(amount: string | undefined | null): number {
  if (amount === undefined || amount === null || amount === "") return 0;
  const parsed = parseFloat(amount);
  return isNaN(parsed) ? 0 : parsed;
}

export function getProductImage(product: ShopifyProduct): string {
  return product.images.edges[0]?.node.url ?? "";
}

export function getVariants(product: ShopifyProduct): ShopifyVariant[] {
  return product.variants.edges.map((e) => e.node);
}

const normalize = (s: string) => s.trim().replace(/\s+/g, " ");

export function findVariant(
  product: ShopifyProduct,
  selectedOptions: Record<string, string>,
): ShopifyVariant | undefined {
  return getVariants(product).find((variant) => {
    return variant.selectedOptions.every((option) => {
      return (selectedOptions[option.name] ?? "").trim() === option.value.trim();
    });
  });
}

export function getStartingPrice(product: ShopifyProduct): number {
  return parsePrice(product.priceRange.minVariantPrice.amount);
}
