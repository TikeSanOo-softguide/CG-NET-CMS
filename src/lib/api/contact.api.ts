import { apiClient } from './client'
import type { Contact, Office } from '@/types'
import { contactResponseSchema, officeResponseSchema, parseApiResponse } from './validation'

interface ContactResponse {
  success: boolean
  data: Contact[]
}

export async function getContact(): Promise<Contact[]> {
  const response = await apiClient.get<ContactResponse>('/web-app/contacts')
  return parseApiResponse<ContactResponse>(contactResponseSchema, response.data, 'contacts').data
}

interface OfficeResponse {
  success: boolean
  data: Office[]
}

export async function getOffices(): Promise<Office[]> {
  const response = await apiClient.get<OfficeResponse>('/offices')
  return parseApiResponse<OfficeResponse>(officeResponseSchema, response.data, 'offices').data
}
