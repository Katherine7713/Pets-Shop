import { Message, createMessage } from "../../domain/entities/Message";
import { ChatRepository } from "../../domain/repositories/ChatRepository";

export class SendMessageUseCase {
    constructor(private readonly chatRpository: ChatRepository) {}

    async execute(
        userInput: string,
        history: Message[]
    ) : Promise<{ userMessage: Message; assistantMessage: Message}> {

        if (!userInput.trim()) {
            throw new Error("El mensaje no puede estar vacío")
        }

        const userMessage = createMessage('user', userInput.trim());
        const responseText = await this.chatRpository.sendMessage(userInput, history);
        const assistantMessage = createMessage('assistant', responseText);

        return { userMessage, assistantMessage };
    }
}