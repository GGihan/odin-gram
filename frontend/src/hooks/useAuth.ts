import type { UserSummaryDto } from '@backend/api';
import { createContext, useContext } from 'react';
import type { KeyedMutator } from 'swr';

export interface AuthContextType {
  user: UserSummaryDto | null;
  isLoadingAuth: boolean;
  mutateUser: KeyedMutator<UserSummaryDto | null>;
  login: (newUser: UserSummaryDto) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
