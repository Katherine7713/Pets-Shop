import { supabase } from '@/src/shared/infrastructure/client';
import { useEffect, useState } from 'react';

export function useRefugioNombre(refugio_id: string) {
    const [nombre, setNombre] = useState<string | null>(null);

    useEffect(() => {
        if (!refugio_id) return;
        supabase
            .from('refugios')
            .select('nombre')
            .eq('id', refugio_id)
            .single()
            .then(({ data }) => setNombre(data?.nombre ?? null));
    }, [refugio_id]);

    return nombre;
}