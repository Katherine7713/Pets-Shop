import { useAuthStore } from "@/src/features/auth/presentation/store/authStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { GetMessagesUseCase } from "../../application/use-cases/GetMessagesUseCase";
import { SendMessageUseCase } from "../../application/use-cases/SendMessageUseCase";
import { SubscribeToRoomUseCase } from "../../application/use-cases/SubscribeToRoomUseCase";
import { Message } from "../../domain/entities/Message";
import { SupabaseChatRepository } from "../../infrastructure/repositories/SupabaseChatRepository";

const chatRepo = new SupabaseChatRepository();
const sendMessageUseCase = new SendMessageUseCase(chatRepo);
const getMessagesUseCase = new GetMessagesUseCase(chatRepo);
const subscribeUseCase = new SubscribeToRoomUseCase(chatRepo);

export function useChat(roomId: string) {
    const user = useAuthStore((s) => s.user);
    const queryClient = useQueryClient();

    const { data: room } = useQuery({
        queryKey: ["room", roomId],
        queryFn: () => chatRepo.getRoom(roomId),
        enabled: !!roomId,
    });

    const { data: messages = [], isLoading } = useQuery({
        queryKey: ["messages", roomId],
        queryFn: () => getMessagesUseCase.execute(roomId),
        enabled: !!user,
        staleTime: 0,
        refetchOnMount: "always",
    });

    useEffect(() => {
        const unsubscribe = subscribeUseCase.execute(roomId, (payload: any) => {
            queryClient.setQueryData(["messages", roomId], (old: Message[] = []) => {
                if (payload.eventType === 'INSERT') {
                    return [...old.filter(m => m.id !== payload.new.id), payload.new];
                }
                if (payload.eventType === 'UPDATE') {
                    return old.map((m) => m.id === payload.new.id ? payload.new : m);
                }
                if (payload.eventType === 'DELETE') {
                    return old.filter((m) => m.id !== payload.old.id);
                }
                return old;
            });
        });
        return unsubscribe;
    }, [roomId, queryClient]);

    const sendMutation = useMutation({
        mutationFn: ({ content, imageUrl }: { content: string; imageUrl?: string }) =>
            sendMessageUseCase.execute(roomId, user!.id, content, imageUrl),
        onMutate: async ({ content, imageUrl }) => {
            const tempMsg: Message = {
                id: `temp-${Date.now()}`,
                roomId, userId: user!.id, content, imageUrl,
                messageType: imageUrl ? 'image' : 'text',
                createdAt: new Date(),
                authorUsername: user!.username,
            };
            queryClient.setQueryData(["messages", roomId], (old: Message[] = []) => [...old, tempMsg]);
            return { tempMsg };
        },
        onSuccess: (realMsg, _vars, context) => {
            queryClient.setQueryData(["messages", roomId], (old: Message[] = []) => {
                return old.map((m) => m.id === context?.tempMsg.id ? realMsg : m);
            });
        },
        onError: (_err, _vars, context) => {
            if (context?.tempMsg) {
                queryClient.setQueryData(["messages", roomId], (old: Message[] = []) => old.filter((m) => m.id !== context.tempMsg.id));
            }
        },
    });

    const updateMutation = useMutation({ mutationFn: (name: string) => chatRepo.updateRoom(roomId, name), onSuccess: () => queryClient.invalidateQueries({ queryKey: ["room", roomId] }) });
    const deleteMutation = useMutation({ mutationFn: () => chatRepo.deleteRoom(roomId), onSuccess: () => queryClient.invalidateQueries({ queryKey: ["rooms"] }) });
    const editMessageMutation = useMutation({ mutationFn: ({ messageId, content }: { messageId: string; content: string }) => chatRepo.updateMessage(messageId, content), onSuccess: () => queryClient.invalidateQueries({ queryKey: ["messages", roomId] }) });
    const deleteMessageMutation = useMutation({ mutationFn: (messageId: string) => chatRepo.deleteMessage(messageId), onSuccess: () => queryClient.invalidateQueries({ queryKey: ["messages", roomId] }) });

    return { 
        messages, 
        room, 
        sendMessage: sendMutation.mutate, 
        editMessage: editMessageMutation.mutate, 
        deleteMessage: deleteMessageMutation.mutate, 
        updateRoom: updateMutation.mutate, 
        deleteRoom: deleteMutation.mutate, 
        isLoading, 
        isSending: sendMutation.isPending 
    };
}