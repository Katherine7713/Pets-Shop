import { supabase } from "@/src/shared/infrastructure/client";
import { Message, Room } from "../../domain/entities/Message";
import { IChatRepository } from "../../domain/repositories/IChatRepository";
export class SupabaseChatRepository implements IChatRepository {
    async getRooms(): Promise<Room[]> {
        const { data, error } = await supabase.from('rooms').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        return (data ?? []).map(this.mapRoom);
    }

    async createRoom(name: string, userId: string): Promise<Room> {
        const { data, error } = await supabase.from('rooms').insert({ name, created_by: userId }).select().single();
        if (error) throw new Error(error.message);
        return this.mapRoom(data);
    }

    async getMessages(roomId: string): Promise<Message[]> {
        const { data, error } = await supabase
            .from('messages')
            .select('id, room_id, user_id, content, created_at, image_url, message_type, profiles(username)')
            .eq('room_id', roomId)
            .order('created_at', { ascending: true })
            .limit(50);
        if (error) throw error;
        return (data ?? []).map(this.mapMessage);
    }

    async updateRoom(roomId: string, name: string): Promise<void> {
        const { error } = await supabase.from('rooms').update({ name }).eq('id', roomId);
        if (error) throw error;
    }

    async deleteRoom(roomId: string): Promise<void> {
        const { error } = await supabase.from('rooms').delete().eq('id', roomId);
        if (error) throw error;
    }

    async sendMessage(roomId: string, userId: string, content: string, imageUrl?: string, messageType?: 'text' | 'image'): Promise<Message> {
        const { data, error } = await supabase
            .from('messages')
            .insert({ 
                room_id: roomId, 
                user_id: userId, 
                content: content.trim() || null, 
                image_url: imageUrl || null, 
                message_type: messageType ?? (imageUrl ? 'image' : 'text'), 
            })
            .select('id, room_id, user_id, content, created_at, image_url, message_type, profiles(username)')
            .single();
        if (error) throw new Error(error.message);
        return this.mapMessage(data);
    }

    async updateMessage(messageId: string, content: string): Promise<void> {
        const { error } = await supabase.from('messages').update({ content }).eq('id', messageId);
        if (error) throw error;
    }

    async deleteMessage(messageId: string): Promise<void> {
        const { error } = await supabase.from('messages').delete().eq('id', messageId);
        if (error) throw error;
    }

    subscribeToRoom(roomId: string, onMessage: (payload: any) => void): () => void {
        const channel = supabase.channel(`room:${roomId}`);
        channel.on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'messages', filter: `room_id=eq.${roomId}` },
            async (payload: any) => {
                if (payload.eventType === 'DELETE') {
                    onMessage(payload);
                    return;
                }
                const newRecord = payload.new as { user_id: string };
                const { data: profile } = await supabase.from('profiles').select('username').eq('id', newRecord.user_id).single();
                onMessage({ 
                    ...payload, 
                    new: this.mapMessage({ ...payload.new, profiles: profile }) 
                });
            }
        );
        channel.subscribe();
        return () => { supabase.removeChannel(channel); };
    }

    subscribeToAllMessages(onNewMessage: (msg: Message, roomName: string) => void): () => void {
        const channel = supabase.channel('global-chat-notifications')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, async (payload: any) => {
                const [roomRes, profileRes] = await Promise.all([
                    supabase.from('rooms').select('name').eq('id', payload.new.room_id).single(),
                    supabase.from('profiles').select('username').eq('id', payload.new.user_id).single()
                ]);
                onNewMessage(this.mapMessage({ ...payload.new, profiles: profileRes.data }), roomRes.data?.name ?? 'Nuevo Mensaje');
            }).subscribe();
        return () => { supabase.removeChannel(channel); };
    }

    private mapRoom = (raw: any): Room => ({ id: raw.id, name: raw.name, createdBy: raw.created_by, createdAt: new Date(raw.created_at) });

    private mapMessage = (raw: any): Message => ({
        id: raw.id, roomId: raw.room_id, userId: raw.user_id, content: raw.content, imageUrl: raw.image_url ?? undefined,
        messageType: raw.message_type, createdAt: new Date(raw.created_at), authorUsername: raw.profiles?.username ?? 'Usuario',
    });

    async getRoom(roomId: string): Promise<Room> {
        const { data, error } = await supabase.from('rooms').select('*').eq('id', roomId).single();
        if (error) throw new Error(error.message);
        return this.mapRoom(data);
    }
}