import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { User } from '../../domain/entities/User';
import { SupabaseAuthRepository } from '../../infrastructure/repositories/SupabaseAuthRepository';

const authRepo = new SupabaseAuthRepository();

interface AuthState {
    user: User | null;
    hydrated: boolean;
    setUser: (user: User | null) => void;
    setHydrated: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            hydrated: false,
            setUser: (user) => set({ user }),
            setHydrated: (value) => set({ hydrated: value }),
        }),
        {
            name: 'auth-storage',
            storage: createJSONStorage(() => AsyncStorage),
            onRehydrateStorage: () => async (state) => {
                const freshUser = await authRepo.getCurrentUser();
                state?.setUser(freshUser);
                state?.setHydrated(true);
            },
        }
    )
);