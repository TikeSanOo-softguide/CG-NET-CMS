import { describe, expect, it } from 'vitest'
import { officeResponseSchema } from '@/lib/api/validation'

describe('officeResponseSchema', () => {
  it('preserves correctly spelled coordinates returned by the offices API', () => {
    const response = officeResponseSchema.parse({
      data: [
        {
          id: 2,
          code: '66',
          name: { en: 'Tachileik Office', my: 'တာချီလိတ်ရုံး', zh: '大其力办公室' },
          address: { en: 'Tachileik', my: 'တာချီလိတ်', zh: '大其力' },
          latitude: '21.6737560',
          longitude: '100.0174530',
          phone_numbers: ['09791234568'],
          social_links: [],
        },
      ],
    })

    expect(response.data[0].latitude).toBe('21.6737560')
    expect(response.data[0].longitude).toBe('100.0174530')
  })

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
