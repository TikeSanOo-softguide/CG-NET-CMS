import { describe, expect, it } from 'vitest'
import { officeResponseSchema } from '@/lib/api/validation'

describe('officeResponseSchema', () => {
  it('accepts empty social_links arrays returned by the offices API', () => {
    const response = officeResponseSchema.parse({
      data: [
        {
          id: 1,
          code: '88',
          name: { en: 'Mongla Office', my: 'မိုင်းလားရုံး', zh: '勐拉办公室' },
          address: {
            en: '130/A Eain Twin Hmu Street',
            my: '130/A Eain Twin Hmu Street',
            zh: '130/A Eain Twin Hmu Street',
          },
          phone_numbers: ['09791234567'],
          social_links: [],
        },
      ],
    })

    expect(response.data).toHaveLength(1)
    expect(response.data[0].name.en).toBe('Mongla Office')
    expect(response.data[0].social_links).toEqual({})
  })
})
