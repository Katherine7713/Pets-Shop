import { IAuthRepository } from "../../domain/repositories/IAuthRepository";

export class LoginWithGoogleUseCase {
    constructor(private readonly authRepo: IAuthRepository) {}
    async execute(): Promise<void> {
        return await this.authRepo.loginWithGoogle();
    }
}