import { Message, Room } from "../entities/Message";

export interface IChatRepository {
    getRooms(): Promise<Room[]>;
    getRoom(roomId: string): Promise<Room>; // 👈 Agrega esta línea
    createRoom(name: string, userId: string): Promise<Room>;
    getMessages(roomId: string): Promise<Message[]>;
    sendMessage(roomId: string, userId: string, content: string, imageUrl?: string, messageType?: 'text' | 'image'): Promise<Message>;
    updateMessage(messageId: string, content: string): Promise<void>;
    deleteMessage(messageId: string): Promise<void>;
    subscribeToRoom(roomId: string, onMessage: (msg: Message) => void): () => void;
    subscribeToAllMessages(onNewMessage: (msg: Message, roomName: string) => void): () => void;
}