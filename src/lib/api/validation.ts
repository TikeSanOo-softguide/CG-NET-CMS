import { z } from 'zod'
import { ApiError } from './errors'

export const bilingualStringSchema = z
  .object({
    en: z.string().nullable().default(''),
    my: z.string().nullable().default(''),
    zh: z.string().nullable().default(''),
  })
  .passthrough()

export const bilingualStringArraySchema = z
  .object({
    en: z.array(z.string()).default([]),
    my: z.array(z.string()).default([]),
    zh: z.array(z.string()).default([]),
  })
  .passthrough()

export const newsCategorySchema = z.object({
  id: z.union([z.number(), z.string()]).transform(Number),
  slug: z.string().default(''),
  name: bilingualStringSchema,
})

export const newsArticleSchema = z.object({
  id: z.union([z.number(), z.string()]).transform(Number),
  slug: z.string().default(''),
  title: bilingualStringSchema,
  description: bilingualStringSchema,
  image_url: z.string().nullable().default(null),
  status: z.string().default('published'),
  category: newsCategorySchema.nullable().default(null),
  created_at: z.string().default(''),
  updated_at: z.string().default(''),
})

export const paginationMetaSchema = z.object({
  current_page: z.coerce.number().int().positive().default(1),
  last_page: z.coerce.number().int().nonnegative().default(1),
  per_page: z.coerce.number().int().positive().default(1),
  total: z.coerce.number().int().nonnegative().default(0),
})

export const paginationLinksSchema = z.object({
  first: z.string().nullable().default(null),
  last: z.string().nullable().default(null),
  prev: z.string().nullable().default(null),
  next: z.string().nullable().default(null),
})

export const newsResponseSchema = z.object({
  data: z.array(newsArticleSchema).default([]),
  links: paginationLinksSchema.default({}),
  meta: paginationMetaSchema.default({}),
})

export const newsCategoriesResponseSchema = z.object({
  data: z.array(newsCategorySchema),
})

export const promotionSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  slug: z.string().default(''),
  title: bilingualStringSchema,
  description: bilingualStringSchema,
  startDate: z.string().nullable().default(null),
  endDate: z.string().nullable().default(null),
  isActive: z.coerce.boolean().default(false),
  imageUrl: z.string().nullable().default(null),
})

export const promotionResponseSchema = z.object({
  data: z.array(promotionSchema).default([]),
  links: paginationLinksSchema.default({}),
  meta: paginationMetaSchema
    .extend({
      from: z.coerce.number().nullable().default(null),
      to: z.coerce.number().nullable().default(null),
    })
    .default({}),
})

export const networkSchema = z.object({
  id: z.union([z.number(), z.string()]).transform(Number),
  name: bilingualStringSchema,
})

export const speedSchema = z.object({
  id: z.union([z.number(), z.string()]).transform(Number),
  mbps: z.coerce.number().nonnegative(),
})

export const termSchema = z.object({
  id: z.union([z.number(), z.string()]).transform(Number),
  months: z.coerce.number().positive(),
})

export const packageSchema = z.object({
  id: z.union([z.number(), z.string()]).transform(Number),
  network: networkSchema,
  speed: speedSchema,
  term: termSchema,
  price: z.union([z.string(), z.number()]).transform(String),
  installation_fee: z.union([z.string(), z.number()]).transform(String),
  image_url: z.string().nullable().default(null),
  includes_free_iptv: z.coerce.boolean().default(false),
  is_active: z.coerce.boolean().default(true),
  recommended: z.coerce.boolean().default(false),
  sort_order: z.coerce.number().default(0),
  created_at: z.string().default(''),
  updated_at: z.string().default(''),
})

export const addonSchema = z.object({
  id: z.union([z.number(), z.string()]).transform(Number),
  name: bilingualStringSchema,
  price: z.coerce.number().nonnegative(),
  image_url: z.string().nullable().default(null),
  is_active: z.coerce.boolean().default(true),
  created_at: z.string().default(''),
  updated_at: z.string().default(''),
})

export const packageResponseSchema = z.object({
  data: z.array(packageSchema).default([]),
})

export const addonResponseSchema = z.object({
  data: z.array(addonSchema).default([]),
})

export const networkResponseSchema = z.object({
  data: z.array(networkSchema).default([]),
})

export const recommendedPackageSchema = z.object({
  id: z.union([z.number(), z.string()]).transform(String),
  slug: z.string().default(''),
  title: bilingualStringSchema,
  imageUrl: z.string().nullable().default(null),
  image_url: z.string().nullable().default(null),
  isFeatured: z.coerce.boolean().default(false),
  isPopular: z.coerce.boolean().default(false),
})

export const recommendedPackagesResponseSchema = z
  .union([
    z.array(recommendedPackageSchema),
    z.object({ data: z.array(recommendedPackageSchema).default([]) }),
  ])
  .transform((value) => (Array.isArray(value) ? value : value.data))

export const bannerResponseSchema = z.object({
  success: z.boolean().default(true),
  data: z
    .array(
      z.object({
        id: z.union([z.number(), z.string()]).transform(Number),
        image_url_en: z.string().default(''),
        image_url_zh: z.string().default(''),
        image_url_my: z.string().default(''),
        type: z.string(),
      })
    )
    .default([]),
})

export const contactResponseSchema = z.object({
  success: z.boolean().default(true),
  data: z
    .array(
      z.object({
        id: z.union([z.number(), z.string()]).transform(Number),
        contact_point: z.string().default(''),
      })
    )
    .default([]),
})

const officeSocialLinksSchema = z.preprocess(
  (value) => (Array.isArray(value) && value.length === 0 ? {} : value),
  z.record(z.string(), z.string()).default({})
)

export const officeResponseSchema = z.object({
  success: z.boolean().default(true),
  data: z
    .array(
      z.object({
        id: z.union([z.number(), z.string()]).transform(Number),
        code: z.string().default(''),
        name: bilingualStringSchema,
        address: bilingualStringSchema,
        phone_numbers: z.array(z.string()).default([]),
        latitude: z.union([z.number(), z.string()]).nullable().optional(),
        longitude: z.union([z.number(), z.string()]).nullable().optional(),
        longtitude: z.union([z.number(), z.string()]).nullable().optional(),
        lattitude: z.union([z.number(), z.string()]).nullable().optional(),
        social_links: officeSocialLinksSchema,
      })
    )
    .default([]),
})

export const appVersionSchema = z.object({
  id: z.union([z.number(), z.string()]).transform(Number),
  platform: z.enum(['android', 'ios']),
  version: z.string().default(''),
  minimum_version: z.string().default(''),
  download_url: z.string().default(''),
  release_notes: z
    .object({
      en: z.string().default(''),
      zh: z.string().default(''),
      my: z.string().default(''),
    })
    .default({ en: '', zh: '', my: '' }),
  force_update: z.coerce.boolean().default(false),
  status: z.string().default('active'),
  created_by: z.union([z.number(), z.string(), z.null()]).nullable().default(null),
  updated_by: z.union([z.number(), z.string(), z.null()]).nullable().default(null),
  created_at: z.string().default(''),
  updated_at: z.string().default(''),
})

export const appVersionResponseSchema = z.object({
  data: z.array(appVersionSchema).default([]),
})

export const apiArraySchema = z.array(z.record(z.string(), z.unknown()))
export const apiObjectSchema = z.record(z.string(), z.unknown())

export const galleryResponseSchema = z.object({
  data: z
    .array(
      z.object({
        id: z.union([z.string(), z.number()]).transform(String),
        label: bilingualStringSchema,
        imageUrl: z.string().nullable().default(null),
      })
    )
    .default([]),
})

const coverageCoordinatesSchema = z.object({
  id: z.union([z.number(), z.string()]).transform(Number),
  name: bilingualStringSchema,
  latitude: z.coerce.number().nullable(),
  longitude: z.coerce.number().nullable(),
})

export const coverageAreaSchema = coverageCoordinatesSchema

export const coverageRegionSchema = coverageCoordinatesSchema.extend({
  areas: z.array(coverageAreaSchema).default([]),
})

export const coverageStateSchema = coverageCoordinatesSchema.extend({
  regions: z.array(coverageRegionSchema).default([]),
})

export const coverageCitySchema = coverageStateSchema

export const statesResponseSchema = z.object({
  data: z.array(coverageStateSchema).default([]),
  links: paginationLinksSchema.default({}),
  meta: paginationMetaSchema.default({}),
})

export const regionsResponseSchema = z.object({
  data: z.array(coverageRegionSchema).default([]),
  links: paginationLinksSchema.default({}),
  meta: paginationMetaSchema.default({}),
})

export const areasResponseSchema = z.object({
  data: z.array(coverageAreaSchema).default([]),
  links: paginationLinksSchema.default({}),
  meta: paginationMetaSchema.default({}),
})

export const locationsResponseSchema = z.object({
  data: z.array(coverageStateSchema).default([]),
  links: paginationLinksSchema.default({}),
  meta: paginationMetaSchema.default({}),
})

export function parseApiResponse<T>(schema: z.ZodTypeAny, value: unknown, resource: string): T {
  const result = schema.safeParse(value)
  if (!result.success) {
    throw new ApiError(`Invalid ${resource} response`, {
      kind: 'validation',
      cause: result.error,
    })
  }
  return result.data as T
}

export const serviceSchema = z.object({
  id: z.union([z.number(), z.string()]).transform(Number),
  slug: z.string().default(''),
  title: bilingualStringSchema,
  description: bilingualStringSchema,
  image_url: z.string().nullable().default(null),
  status: z.string().default('published'),
  created_at: z.string().default(''),
  updated_at: z.string().default(''),
})

export const serviceResponseSchema = z.object({
  data: z.array(serviceSchema).default([]),
  links: paginationLinksSchema.default({}),
  meta: paginationMetaSchema
    .extend({
      from: z.coerce.number().nullable().default(null),
      to: z.coerce.number().nullable().default(null),
    })
    .default({}),
})
