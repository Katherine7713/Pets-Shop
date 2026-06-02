import { Adopcion, CreateAdopcionDto, UpdateAdopcionDto } from '../../domain/entities/Adopcion';
import { Adoptante } from '../../domain/entities/Adoptante';
import { IAdopcionRepository } from "../../domain/repositories/IAdopcionRepository";

export class CreateAdopcionUseCase {
    constructor(private readonly repo: IAdopcionRepository) {}
    execute(dto: CreateAdopcionDto) { return this.repo.createAdopcion(dto); }
}

export class CheckAdoptanteUseCase {
    constructor(private readonly repo: IAdopcionRepository) {}
    execute(userId: string) { return this.repo.checkAdoptante(userId); }
}

export class CreateAdoptanteUseCase {
    constructor(private readonly repo: IAdopcionRepository) {}
    execute(dto: Adoptante) { return this.repo.createAdoptante(dto); }
}

export class GetMyAdopcionesUseCase {
    constructor(private readonly repo: IAdopcionRepository) {}
    execute() { return this.repo.getMyAdopciones(); }
}

export class GetRefugioAdopcionesUseCase {
    constructor(private readonly repo: IAdopcionRepository) {}
    execute(refugioId: string) { return this.repo.getRefugioAdopciones(refugioId); }
}

export class UpdateAdopcionStatusUseCase {
    constructor(private readonly repo: IAdopcionRepository) {}
    execute(id: string, dto: UpdateAdopcionDto) { return this.repo.updateStatus(id, dto); }
}