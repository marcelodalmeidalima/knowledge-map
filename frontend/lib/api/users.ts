import type { SuccessResponse, Profile, Team, UserType } from '@/types/api';

export interface UserDTO {
  id:      string;
  name:    string;
  email:   string;
  picture: string;
  profile: Profile;
  team:    Team[];
  type:    UserType[];
}

export interface UpdateUserPayload {
  profile?: Profile;
  team?:    Team[];
  type?:    UserType[];
}

const API = process.env.NEXT_PUBLIC_API_URL;
const authHeaders = (token: string) => ({
  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
});

export const getUsers = (token: string): Promise<SuccessResponse<UserDTO[]>> =>
  fetch(`${API}/api/users`, authHeaders(token)).then(r => r.json());

export const updateUser = (token: string, id: string, payload: UpdateUserPayload): Promise<SuccessResponse<UserDTO>> =>
  fetch(`${API}/api/users/${id}`, {
    method: 'PATCH',
    ...authHeaders(token),
    body: JSON.stringify(payload),
  }).then(r => r.json());
