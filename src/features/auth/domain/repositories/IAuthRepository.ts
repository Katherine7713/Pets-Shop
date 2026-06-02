import { User } from '../entities/User';

export interface IAuthRepository {
    login(email: string, password: string): Promise<User>;
    loginWithGoogle(): Promise<void>;
    register(email: string, password: string, username: string, rol: 'cliente' | 'refugio', emailRedirectTo?: string): Promise<User>;
    forgotPassword(email: string): Promise<void>;
    logout(): Promise<void>;
    getCurrentUser(): Promise<User | null>;
}