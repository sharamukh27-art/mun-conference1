'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { request } from '@/lib/client'
import { useToast } from '@/hooks/use-toast'

const KEY = ['registrations']

/** The one source of data for all three dashboards. Checks for new registrations every 20 seconds. */
export function useRegistrations() {
  const query = useQuery({
    queryKey: KEY,
    queryFn: () => request('/api/registrations').then((r) => r.registrations),
    refetchInterval: 20_000,
    retry: (count, error) => error.status !== 401 && count < 2,
  })
  // The session has ended, so go back to sign in.
  if (query.error?.status === 401 && typeof window !== 'undefined') window.location.assign('/admin/login')
  return query
}

function useOptimistic(mutationFn, apply, success) {
  const client = useQueryClient()
  const { toast } = useToast()
  return useMutation({
    mutationFn,
    onMutate: async (input) => {
      await client.cancelQueries({ queryKey: KEY })
      const before = client.getQueryData(KEY)
      client.setQueryData(KEY, (list) => list && apply(list, input))
      return { before }
    },
    onError: (error, _input, context) => {
      client.setQueryData(KEY, context?.before)
      toast({ title: 'That change was not saved', description: error.message, variant: 'destructive' })
    },
    onSuccess: (_data, input) => toast({ title: success(input) }),
    onSettled: () => client.invalidateQueries({ queryKey: KEY }),
  })
}

const SAID = { approved: 'approved', rejected: 'rejected', pending: 'moved back to pending' }

export const useSetStatus = () =>
  useOptimistic(
    ({ id, status }) => request('/api/registrations', { method: 'PUT', json: { id, status } }),
    (list, { id, status }) => list.map((r) => (r.id === id ? { ...r, status } : r)),
    ({ name, status }) => `${name} ${SAID[status]}`
  )

export const useRemove = () =>
  useOptimistic(
    ({ id }) => request(`/api/registrations?id=${encodeURIComponent(id)}`, { method: 'DELETE' }),
    (list, { id }) => list.filter((r) => r.id !== id),
    ({ name }) => `${name} deleted`
  )
