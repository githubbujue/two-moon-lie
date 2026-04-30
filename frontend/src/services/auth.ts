import api from './api';

export interface LoginParams {
  username: string;
  password: string;
}

export interface RegisterParams extends LoginParams {
  email?: string;
}

export interface AuthResponse {
  code: number;
  message: string;
  data: {
    user: {
      id: number;
      username: string;
      email: string | null;
      createdAt: string;
    };
    token: string;
  };
}

export const login = async (params: LoginParams): Promise<AuthResponse> => {
  return api.post<AuthResponse>('/auth/login', params);
};

export const register = async (params: RegisterParams): Promise<AuthResponse> => {
  return api.post<AuthResponse>('/auth/register', params);
};

export const getCurrentUser = async () => {
  return api.get('/auth/me');
};
