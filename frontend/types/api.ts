export interface SuccessResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  error: {
    code: string;
    message: string;
  };
}

export type Profile  = 'Admin' | 'Leadership' | 'Frontline';
export type Team     = 'Pre-Sales' | 'Post-Sales';
export type UserType = 'Tech' | 'Business';

export interface AuthUser {
  id:      string;
  email:   string;
  name:    string;
  picture: string;
  profile: Profile;
  team:    Team[];
  type:    UserType[];
}
