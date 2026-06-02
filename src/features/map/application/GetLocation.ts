import { IMapRepository } from "../domain/repositories/IMapRepository";

export class GetLocation {
    constructor(private repository: IMapRepository) {}
    execute() { return this.repository.getCurrentLocation(); }
}