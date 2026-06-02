import { useAuthStore } from "@/src/features/auth/presentation/store/authStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { CreateRoomUseCase } from "../../application/use-cases/CreateRoomUseCase";
import { GetRoomsUseCase } from "../../application/use-cases/GetRoomUseCase";
import { Room } from "../../domain/entities/Message";
import { SupabaseChatRepository } from "../../infrastructure/repositories/SupabaseChatRepository";

const chatRepo = new SupabaseChatRepository();
const getRoomsUseCase = new GetRoomsUseCase(chatRepo);
const createRoomUseCase = new CreateRoomUseCase(chatRepo);

export function useRooms() {
    const user = useAuthStore((s) => s.user);
    const queryClient = useQueryClient();

    const { data: rooms = [], isLoading } = useQuery({
        queryKey: ["rooms"],
        queryFn: () => getRoomsUseCase.execute(),
        enabled: !!user,
    });

    const createMutation = useMutation({
        mutationFn: (name: string) => createRoomUseCase.execute(name, user!.id),
        onSuccess: (newRoom) => {
            queryClient.setQueryData(["rooms"], (old: Room[] = []) => [newRoom, ...old]);
        },
    });

    useEffect(() => {
        if (!user?.id) return;
        const channel = chatRepo.subscribeToAllMessages((payload) => {
            console.log("Nuevo mensaje recibido:", payload);
        });

        return () => {
            channel();
        };
    }, [user?.id]);

    return {
        rooms,
        isLoading,
        createRoom: createMutation.mutate,
        isCreating: createMutation.isPending,
        createError: createMutation.error ? (createMutation.error as Error).message : null,
    };
}