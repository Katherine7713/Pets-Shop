import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    CreateRefugioUseCase,
    DeleteRefugioUseCase,
    GetAllRefugiosUseCase,
    GetRefugioByIdUseCase,
    UpdateRefugioUseCase,
} from '../../application/use-cases/RefugioUseCase';
import { CreateRefugioDto, UpdateRefugioDto } from '../../domain/entities/Refugio';
import { SupabaseRefugioRepository } from '../../infrastructure/repositories/SupabaseRefugioRepository';

const repo = new SupabaseRefugioRepository();

const getAllUseCase  = new GetAllRefugiosUseCase(repo);
const getByIdUseCase = new GetRefugioByIdUseCase(repo);
const createUseCase  = new CreateRefugioUseCase(repo);
const updateUseCase  = new UpdateRefugioUseCase(repo);
const deleteUseCase = new DeleteRefugioUseCase(repo);

export function useAvailableRefugios() {
    const { data: refugios = [], isLoading } = useQuery({
        queryKey: ['refugios'],
        queryFn:  () => getAllUseCase.execute(),
    });

    return { refugios, isLoading };
}

export function useRefugio(id?: string) {
    const queryClient = useQueryClient();

    const { data: refugio, isLoading } = useQuery({
        queryKey: ['refugio', id],
        queryFn:  () => getByIdUseCase.execute(id!),
        enabled:  !!id,
    });

    const createMutation = useMutation({
        mutationFn: (dto: CreateRefugioDto) => createUseCase.execute(dto),
        onSuccess:  () => queryClient.invalidateQueries({ queryKey: ['refugios'] }),
    });

    const updateMutation = useMutation({
        mutationFn: ({ id: targetId, ...dto }: UpdateRefugioDto & { id: string }) =>
            updateUseCase.execute(targetId, dto as UpdateRefugioDto),
        onSuccess: () => {queryClient.invalidateQueries({ queryKey: ['refugios'] }); queryClient.invalidateQueries({ queryKey: ['refugio', id] });}
    });
    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteUseCase.execute(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['refugios'] }),
    });

    return {
        refugio,
        isLoading,
        createRefugio: createMutation.mutate,
        updateRefugio: (targetId: string, dto: UpdateRefugioDto) => updateMutation.mutate({ id: targetId, ...dto }),
        isCreating:  createMutation.isPending,
        isUpdating:  updateMutation.isPending,
        createError: createMutation.error?.message ?? null,
        updateError: updateMutation.error?.message ?? null,
        deleteRefugio: deleteMutation.mutate,
        isDeleting: deleteMutation.isPending,
    };
}