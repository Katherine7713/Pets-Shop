import * as Speech from 'expo-speech';
import { useCallback, useState } from 'react';
import { SendMessageUseCase } from '../../application/usecases/SendMessageUseCase';
import { ChatRepositoryImpl } from '../../data/repositories/ChatRepositoryImpl';
import { Message } from '../../domain/entities/Message';

const sendMessageUseCase = new SendMessageUseCase(new ChatRepositoryImpl());

function stripMarkdown(text: string): string {
    return text
        .replace(/\*\*(.*?)\*\*/g, '$1')
        .replace(/\*(.*?)\*/g, '$1')
        .replace(/__(.*?)__/g, '$1')
        .replace(/_(.*?)_/g, '$1')
        .replace(/`{1,3}[^`]*`{1,3}/g, '')
        .replace(/#{1,6}\s/g, '')
        .replace(/>\s/g, '')
        .replace(/[-*+]\s/g, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .trim();
}

export const useChat = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const sendMessage = useCallback(async (userInput: string) => {
        setIsLoading(true);
        setError(null);
        try {
        const { userMessage, assistantMessage } =
            await sendMessageUseCase.execute(userInput, messages);
        setMessages(prev => [...prev, userMessage, assistantMessage]);
            Speech.speak(stripMarkdown(assistantMessage.content), {
            language: 'es-ES',
            pitch: 1.0,
            rate: 1.0,
            });
        } catch (err) {
        setError(err instanceof Error ? err.message : 'Error desconocido');
        } finally {
        setIsLoading(false);
        }
    }, [messages]);

    const clearChat = useCallback(() => {
        setMessages([]);
        setError(null);
    }, []);

    return { messages, isLoading, error, sendMessage, clearChat };
};