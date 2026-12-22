import { apiClient } from './client'

export interface DeleteAccountRequest {
  username: string
  phone_number: string
  reason: string
  additional_information?: string
}

export async function submitDeleteAccountRequest(
  request: DeleteAccountRequest
): Promise<void> {
  await apiClient.post('/customer/delete-account', request)
}
