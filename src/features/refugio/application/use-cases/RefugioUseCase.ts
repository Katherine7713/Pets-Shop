import { CreateRefugioDto, Refugio, UpdateRefugioDto } from '../../domain/entities/Refugio';
import { IRefugioRepository } from "../../domain/repositories/IRefugioRepository";

export class GetRefugioByIdUseCase {
    constructor(private readonly repo: IRefugioRepository) {}
    execute(id: string): Promise<Refugio> { return this.repo.getById(id); }
}

export class CreateRefugioUseCase {
    constructor(private readonly repo: IRefugioRepository) {}
    execute(dto: CreateRefugioDto): Promise<Refugio> { return this.repo.create(dto); }
}

export class UpdateRefugioUseCase {
    constructor(private readonly repo: IRefugioRepository) {}
    execute(id: string, dto: UpdateRefugioDto): Promise<Refugio> { return this.repo.update(id, dto); }
}

export class GetAllRefugiosUseCase {
    constructor(private repo: IRefugioRepository) {}
    execute() {
        return this.repo.getAll();
    }
}

export class DeleteRefugioUseCase {
    constructor(private repo: IRefugioRepository) {}
    execute(id: string): Promise<void> {
        return this.repo.delete(id);
    }
}