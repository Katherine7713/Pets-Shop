import { useMutation } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { LoginUseCase } from "../../application/use-cases/LoginUseCase";
import { LoginWithGoogleUseCase } from "../../application/use-cases/LoginWithGoogleUseCase";
import { RegisterUseCase } from "../../application/use-cases/RegisterUseCase";
import { SupabaseAuthRepository } from "../../infrastructure/repositories/SupabaseAuthRepository";
import { useAuthStore } from "../store/authStore";

type RegisterDto = {
    email: string;
    password: string;
    username: string;
    rol: 'cliente' | 'refugio';
};

const authRepo           = new SupabaseAuthRepository();
const loginUseCase       = new LoginUseCase(authRepo);
const registerUseCase    = new RegisterUseCase(authRepo);
const googleLoginUseCase = new LoginWithGoogleUseCase(authRepo);

export function useAuth() {
    const { user, setUser } = useAuthStore();
    const router = useRouter();

    const loginMutation = useMutation({
        mutationFn: ({ email, password }: { email: string; password: string }) =>
            loginUseCase.execute(email, password),
        onSuccess: (user) => {
            setUser(user);
            router.replace("/(tabs)");
        },
    });

    const registerMutation = useMutation({
        mutationFn: ({ email, password, username, rol }: RegisterDto) =>
            registerUseCase.execute(email, password, username, rol),
        onSuccess: () => {
            router.replace("/(auth)/login");
        },
    });

    const googleLoginMutation = useMutation({
        mutationFn: () => googleLoginUseCase.execute(),
        onSuccess: async () => {
            const currentUser = await authRepo.getCurrentUser();
            if (currentUser) setUser(currentUser);
            router.replace("/(tabs)");
        },
        onError: (error) => {
            console.log("Google login error:", error.message);
        },
    });

    const logout = async () => {
        try {
            await authRepo.logout();
        } finally {
            setUser(null);
            router.replace("/(auth)/login");
        }
    };

    return {
        user,
        login:            loginMutation.mutate,
        register:         registerMutation.mutate,
        loginWithGoogle:  googleLoginMutation.mutate,
        logout,
        isLoading:        loginMutation.isPending || registerMutation.isPending || googleLoginMutation.isPending,
        error:            loginMutation.error?.message ?? registerMutation.error?.message ?? googleLoginMutation.error?.message ?? null,
    };
}