import { useMutation } from "@tanstack/react-query";
import { ForgotPasswordUseCase } from "../../application/use-cases/ForgotPasswordUseCase";
import { SupabaseAuthRepository } from "../../infrastructure/repositories/SupabaseAuthRepository";

const authRepo = new SupabaseAuthRepository();
const forgotPasswordUseCase = new ForgotPasswordUseCase(authRepo);

export function useForgotPassword() {
    return useMutation({
        mutationFn: (email: string) => forgotPasswordUseCase.execute(email),
    });
}