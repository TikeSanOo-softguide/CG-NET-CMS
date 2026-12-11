import { useQuery } from '@tanstack/react-query'
import { getContact, getOffices } from '@/lib/api/contact.api'

export function useContact() {
  return useQuery({
    queryKey: ['contacts'],
    queryFn: getContact,
    staleTime: 60 * 60 * 1000,
  })
}

export function useOffices() {
  return useQuery({
    queryKey: ['offices'],
    queryFn: getOffices,
    staleTime: 60 * 60 * 1000,
  })
}