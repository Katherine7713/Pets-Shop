import { Room } from "../../domain/entities/Message";
import { IChatRepository } from "../../domain/repositories/IChatRepository";

export class GetRoomsUseCase {
    constructor(private chatRepository: IChatRepository) {}

    async execute(): Promise<Room[]> {
        return this.chatRepository.getRooms();
    }
}