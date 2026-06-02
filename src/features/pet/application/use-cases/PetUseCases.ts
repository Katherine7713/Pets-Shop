import { Pet } from '../../domain/entities/Pet';
import { IPetRepository } from "../../domain/repositories/IPetRepository";

export class GetAvailablePetsUseCase {
    constructor(private readonly repo: IPetRepository) {}
    execute(): Promise<Pet[]> { return this.repo.getAvailable(); }
}

export class GetRefugioPetsUseCase {
    constructor(private readonly repo: IPetRepository) {}
    execute(refugioId: string): Promise<Pet[]> { return this.repo.getByRefugio(refugioId); }
}

export class GetPetByIdUseCase {
    constructor(private readonly repo: IPetRepository) {}
    execute(id: string): Promise<Pet> { return this.repo.getById(id); }
}

export class CreatePetUseCase {
    constructor(private readonly repo: IPetRepository) {}
    execute(dto: Parameters<IPetRepository['create']>[0]): Promise<Pet> {
        return this.repo.create(dto);
    }
}

export class UpdatePetUseCase {
    constructor(private readonly repo: IPetRepository) {}
    execute(id: string, dto: Parameters<IPetRepository['update']>[1]): Promise<Pet> {
        return this.repo.update(id, dto);
    }
}

export class DeletePetUseCase {
    constructor(private readonly repo: IPetRepository) {}
    execute(id: string): Promise<void> { return this.repo.delete(id); }
}