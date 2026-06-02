import { AuthError } from '@/src/shared/domain/errors/AppError';
import { User } from '../../domain/entities/User';
import { IAuthRepository } from '../../domain/repositories/IAuthRepository';

export class RegisterUseCase {
    constructor(private readonly authRepo: IAuthRepository) {}

    async execute(
        email: string,
        password: string,
        username: string,
        rol: 'cliente' | 'refugio',
    ): Promise<User> {
        if (!email || !password || !username || !rol)
            throw new AuthError('Todos los campos son obligatorios');
        if (password.length < 6)
            throw new AuthError('La contraseña debe tener al menos 6 caracteres');
        if (username.includes(' '))
            throw new AuthError('El nombre de usuario no puede contener espacios');

        const emailRedirectTo = `${process.env.EXPO_PUBLIC_WEB_URL}/confirm-email`;
        console.log('emailRedirectTo:', emailRedirectTo);
        try {
            return await this.authRepo.register(
                email.trim().toLowerCase(),
                password,
                username.trim(),
                rol,
                emailRedirectTo,
            );
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Error al registrar usuario';
            throw new AuthError(message);
        }
    }
}