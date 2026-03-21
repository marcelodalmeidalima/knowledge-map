'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import * as usersApi from '@/lib/api/users';

export function useUsers() {
  const { data: session } = useSession();
  return useQuery({
    queryKey: ['users'],
    queryFn:  () => usersApi.getUsers(session!.accessToken),
    enabled:  !!session,
    select:   res => res.data,
  });
}

export function useUpdateUser() {
  const { data: session } = useSession();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: usersApi.UpdateUserPayload }) =>
      usersApi.updateUser(session!.accessToken, id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });
}
