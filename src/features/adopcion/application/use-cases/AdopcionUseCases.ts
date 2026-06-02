import { Adopcion, CreateAdopcionDto, UpdateAdopcionDto } from '../../domain/entities/Adopcion';
import { Adoptante } from '../../domain/entities/Adoptante';
import { IAdopcionRepository } from '../../domain/repositories/IAdopcionRepository';

export class CheckAdoptanteUseCase {
    constructor(private readonly repo: IAdopcionRepository) {}
    execute(userId: string): Promise<boolean> {
        return this.repo.checkAdoptante(userId);
    }
}

export class CreateAdoptanteUseCase {
    constructor(private readonly repo: IAdopcionRepository) {}
    execute(dto: Adoptante): Promise<void> {
        return this.repo.createAdoptante(dto);
    }
}

export class CreateAdopcionUseCase {
    constructor(private readonly repo: IAdopcionRepository) {}
    execute(dto: CreateAdopcionDto): Promise<Adopcion> {
        return this.repo.createAdopcion(dto);
    }
}

export class GetMyAdopcionesUseCase {
    constructor(private readonly repo: IAdopcionRepository) {}
    execute(): Promise<Adopcion[]> {
        return this.repo.getMyAdopciones();
    }
}

export class GetRefugioAdopcionesUseCase {
    constructor(private readonly repo: IAdopcionRepository) {}
    execute(refugioId: string): Promise<Adopcion[]> {
        return this.repo.getRefugioAdopciones(refugioId);
    }
}

export class UpdateAdopcionStatusUseCase {
    constructor(private readonly repo: IAdopcionRepository) {}
    execute(id: string, dto: UpdateAdopcionDto): Promise<Adopcion> {
        return this.repo.updateStatus(id, dto);
    }
}