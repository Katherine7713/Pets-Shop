import { decode } from 'base64-arraybuffer';
import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from './client';

export async function pickAndUploadImage(): Promise<string | null> {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
        throw new Error('Se necesita permiso para acceder a la galería');
    }

    const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
        base64: true,
    });

    if (result.canceled || !result.assets?.length) return null;

    const asset = result.assets[0];
    const base64 = asset.base64
        ?? await FileSystem.readAsStringAsync(asset.uri, { encoding: 'base64' });

    const mimeType = asset.mimeType ?? 'image/jpeg';
    const ext      = mimeType.split('/')[1] ?? 'jpg';
    const filePath = `public/${Date.now()}.${ext}`;

    const { error } = await supabase.storage
        .from('pet-images')           // ← bucket dedicado a mascotas
        .upload(filePath, decode(base64), { contentType: mimeType, upsert: false });

    if (error) throw new Error(error.message);

    return supabase.storage.from('pet-images').getPublicUrl(filePath).data.publicUrl;
}