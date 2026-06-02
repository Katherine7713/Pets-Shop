import { AuthError } from '@/src/shared/domain/errors/AppError';
import { IAuthRepository } from '../../domain/repositories/IAuthRepository';

export class ForgotPasswordUseCase {
    constructor(private readonly authRepo: IAuthRepository) {}

    async execute(email: string): Promise<void> {
        if (!email) throw new AuthError('El correo es requerido');
        try {
            await this.authRepo.forgotPassword(email.trim().toLowerCase());
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Error al enviar el correo';
            throw new AuthError(message);
        }
    }
}