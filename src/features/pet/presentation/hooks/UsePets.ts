import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    CreatePetUseCase,
    DeletePetUseCase,
    GetAvailablePetsUseCase,
    GetPetByIdUseCase,
    GetRefugioPetsUseCase,
    UpdatePetUseCase,
} from '../../application/use-cases/PetUseCases';
import { CreatePetDto, UpdatePetDto } from '../../domain/entities/Pet';
import { SupabasePetRepository } from '../../infrastructure/repositories/SupabasePetRepository';

const repo = new SupabasePetRepository();

const getAvailablePetsUseCase = new GetAvailablePetsUseCase(repo);
const getRefugioPetsUseCase   = new GetRefugioPetsUseCase(repo);
const getPetByIdUseCase       = new GetPetByIdUseCase(repo);
const createPetUseCase        = new CreatePetUseCase(repo);
const updatePetUseCase        = new UpdatePetUseCase(repo);
const deletePetUseCase        = new DeletePetUseCase(repo);

export function useAvailablePets() {
    const queryClient = useQueryClient();

    const { data: pets = [], isLoading } = useQuery({
        queryKey: ['pets', 'available'],
        queryFn: () => getAvailablePetsUseCase.execute(),
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deletePetUseCase.execute(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pets'] }),
    });

    return { pets, isLoading, deletePet: deleteMutation.mutate };
}

export function useRefugioPets(refugioId: string | undefined) {
    const queryClient = useQueryClient();

    const { data: pets = [], isLoading } = useQuery({
        queryKey: ['pets', 'refugio', refugioId],
        queryFn: () => getRefugioPetsUseCase.execute(refugioId!),
        enabled: !!refugioId,
    });

    const createMutation = useMutation({
        mutationFn: (dto: CreatePetDto) => createPetUseCase.execute(dto),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['pets', 'refugio', refugioId] });
            queryClient.invalidateQueries({ queryKey: ['pets', 'available'] }); // ← agregar esto
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, dto }: { id: string; dto: UpdatePetDto }) =>
            updatePetUseCase.execute(id, dto),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pets', 'refugio', refugioId] }),
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deletePetUseCase.execute(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pets', 'refugio', refugioId] }),
    });

    return {
        pets,
        isLoading,
        createPet:   createMutation.mutate,
        updatePet:   updateMutation.mutate,
        deletePet:   deleteMutation.mutate,
        isCreating:  createMutation.isPending,
        isUpdating:  updateMutation.isPending,
        isDeleting:  deleteMutation.isPending,
        createError: createMutation.error?.message ?? null,
    };
}

export function usePetDetail(id: string | undefined) {
    const queryClient = useQueryClient();

    const { data: pet, isLoading } = useQuery({
        queryKey: ['pet', id],
        queryFn: () => getPetByIdUseCase.execute(id!),
        enabled: !!id,
    });

    const updateMutation = useMutation({
        mutationFn: (dto: UpdatePetDto) => updatePetUseCase.execute(id!, dto),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['pet', id] });
            queryClient.invalidateQueries({ queryKey: ['pets'] });
        },
    });

    return {
        pet,
        isLoading,
        updatePet:  updateMutation.mutate,
        isUpdating: updateMutation.isPending,
        error:      updateMutation.error?.message ?? null,
    };
}