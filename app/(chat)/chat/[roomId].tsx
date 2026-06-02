import { useAuthStore } from "@/src/features/auth/presentation/store/authStore";
import { Message } from "@/src/features/chat/domain/entities/Message";
import { useChat } from "@/src/features/chat/presentation/hooks/useChat";
import { pickAndUploadImage } from "@/src/shared/infrastructure/StorageService";
import { Ionicons } from '@expo/vector-icons';
import { useHeaderHeight } from "@react-navigation/elements";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Animated,
    FlatList,
    Image,
    Keyboard,
    KeyboardAvoidingView,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native";

const DARK = "#29425f";
const GRAY_MID = "#6b7280";
const GRAY_LIGHT = "#f3f4f6";
const GRAY_300 = "#d1d5db";

const CircularMenu = ({ visible, onClose, options }: any) => {
    const scale = useRef(new Animated.Value(0)).current;
    useEffect(() => {
        Animated.spring(scale, { toValue: visible ? 1 : 0, useNativeDriver: true, friction: 8 }).start();
    }, [visible]);

    if (!visible) return null;

    return (
        <Modal transparent visible={visible} animationType="none">
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.overlay} />
            </TouchableWithoutFeedback>
            <View style={styles.menuContainer}>
                {options.map((opt: any, i: number) => (
                    <Animated.View key={i} style={[styles.menuItem, { transform: [{ scale }] }]}>
                        <Text style={styles.menuLabel}>{opt.label}</Text>
                        <TouchableOpacity style={styles.iconBtn} onPress={() => { opt.onPress(); onClose(); }}>
                            <Ionicons name={opt.icon} size={24} color="white" />
                        </TouchableOpacity>
                    </Animated.View>
                ))}
            </View>
        </Modal>
    );
};

export default function ChatScreen() {
    const { roomId } = useLocalSearchParams<{ roomId: string }>();
    const { messages, sendMessage, isLoading, room, deleteRoom, updateRoom, deleteMessage, editMessage } = useChat(roomId);
    const user = useAuthStore((s) => s.user);
    const headerHeight = useHeaderHeight() ?? 0;
    const navigation = useNavigation();
    const router = useRouter();
    const [input, setInput] = useState("");
    const [isUploading, setIsUploading] = useState(false);
    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
    const [isEditMsgModalVisible, setIsEditMsgModalVisible] = useState(false);
    const [isMsgOptionsVisible, setIsMsgOptionsVisible] = useState(false);
    const [isMenuVisible, setIsMenuVisible] = useState(false);
    const [tempName, setTempName] = useState("");
    const [selectedMsg, setSelectedMsg] = useState<Message | null>(null);
    const [editMsgText, setEditMsgText] = useState("");

    const isSeller = user?.id === room?.createdBy;

    useLayoutEffect(() => {
        navigation.setParams({ roomName: room?.name } as any);
        navigation.setOptions({
            title: room?.name ?? "",
            headerRight: () => isSeller ? (
                <TouchableOpacity onPress={() => setIsMenuVisible(true)} style={{ marginRight: 10 }}>
                    <Text style={{ fontSize: 24, fontWeight: 'bold', color: DARK }}>...</Text>
                </TouchableOpacity>
            ) : null,
        });
    }, [navigation, isSeller, room?.name]);

    const menuOptions = [
        { icon: 'pencil', label: 'Editar', onPress: () => { setTempName(room?.name ?? ""); setIsEditModalVisible(true); } },
        { icon: 'trash', label: 'Eliminar', onPress: () => setIsDeleteModalVisible(true)},
    ];

    const handleSend = useCallback(() => {
        if (!input.trim()) return;
        sendMessage({ content: input.trim() });
        setInput("");
    }, [input, sendMessage]);

    const handleImagePick = useCallback(async () => {
        try {
            setIsUploading(true);
            const imageUrl = await pickAndUploadImage();
            if (imageUrl) sendMessage({ content: "", imageUrl });
        } catch (e: any) {
            Alert.alert("Error", e.message);
        } finally {
            setIsUploading(false);
        }
    }, [sendMessage]);

    const renderMsg = ({ item }: { item: Message }) => {
        const isOwn = item.userId === user?.id;
        const initials = (item.authorUsername ?? "?").charAt(0).toUpperCase();
        return (
            <TouchableOpacity onLongPress={() => { if(isOwn) { setSelectedMsg(item); setIsMsgOptionsVisible(true); } }} activeOpacity={0.8}>
                <View style={[styles.row, isOwn && styles.rowOwn]}>
                    {!isOwn && <View style={styles.avatar}><Text style={styles.avatarText}>{initials}</Text></View>}
                    <View style={[styles.bubble, isOwn ? styles.ownBubble : styles.otherBubble]}>
                        {!isOwn && <Text style={styles.author}>{item.authorUsername}</Text>}
                        {item.imageUrl && <Image source={{ uri: item.imageUrl }} style={styles.msgImage} />}
                        {!!item.content && <Text style={[styles.msgText, isOwn && styles.msgTextOwn]}>{item.content}</Text>}
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    if (isLoading) return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={DARK} /></View>;

    return (
        <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={headerHeight}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={{ flex: 1 }}>
                    <FlatList 
                        data={[...messages].reverse()} 
                        keyExtractor={(m, index) => `${m.id}-${index}`}
                        renderItem={renderMsg} 
                        contentContainerStyle={styles.messagesList} 
                        style={{ flex: 1 }} 
                        inverted 
                        keyboardShouldPersistTaps="handled" 
                    />
                    
                    <CircularMenu visible={isMenuVisible} onClose={() => setIsMenuVisible(false)} options={menuOptions} />

                    <Modal visible={isMsgOptionsVisible} transparent animationType="fade">
                        <TouchableWithoutFeedback onPress={() => setIsMsgOptionsVisible(false)}>
                            <View style={styles.modalOverlay} />
                        </TouchableWithoutFeedback>
                        <View style={[styles.modalOverlay, { justifyContent: 'flex-end' }]}>
                            <View style={[styles.modalContent, { marginBottom: 30 }]}>
                                <TouchableOpacity style={{ padding: 15 }} onPress={() => { setEditMsgText(selectedMsg?.content ?? ""); setIsMsgOptionsVisible(false); setIsEditMsgModalVisible(true); }}>
                                    <Text style={{ fontSize: 16 }}>Editar</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={{ padding: 15 }} onPress={() => { deleteMessage(selectedMsg!.id); setIsMsgOptionsVisible(false); }}>
                                    <Text style={{ fontSize: 16, color: 'red' }}>Eliminar</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </Modal>

                    <Modal visible={isEditModalVisible} transparent animationType="fade">
                        <View style={styles.modalOverlay}>
                            <View style={styles.modalContent}>
                                <Text style={styles.modalTitle}>Editar nombre</Text>
                                <TextInput style={styles.modalInput} value={tempName} onChangeText={setTempName} autoFocus />
                                <View style={styles.modalButtons}>
                                    <TouchableOpacity onPress={() => setIsEditModalVisible(false)}><Text style={{ color: GRAY_MID, marginRight: 20 }}>Cancelar</Text></TouchableOpacity>
                                    <TouchableOpacity onPress={async () => { await updateRoom(tempName); setIsEditModalVisible(false); }}><Text style={{ fontWeight: 'bold', color: DARK }}>Guardar</Text></TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </Modal>

                    <Modal visible={isDeleteModalVisible} transparent animationType="fade">
                        <View style={styles.modalOverlay}>
                            <View style={styles.modalContent}>
                                <Text style={styles.modalTitle}>Eliminar sala</Text>
                                <Text style={{ marginBottom: 20, color: GRAY_MID }}>¿Estás seguro de que deseas eliminar este canal definitivamente?</Text>
                                <View style={styles.modalButtons}>
                                    <TouchableOpacity onPress={() => setIsDeleteModalVisible(false)}><Text style={{ color: GRAY_MID, marginRight: 20 }}>Cancelar</Text></TouchableOpacity>
                                    <TouchableOpacity onPress={async () => { await deleteRoom(); setIsDeleteModalVisible(false); router.back(); }}><Text style={{ fontWeight: 'bold', color: 'red' }}>Eliminar</Text></TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </Modal>

                    <Modal visible={isEditMsgModalVisible} transparent animationType="fade">
                        <View style={styles.modalOverlay}>
                            <View style={styles.modalContent}>
                                <Text style={styles.modalTitle}>Editar mensaje</Text>
                                <TextInput style={styles.modalInput} value={editMsgText} onChangeText={setEditMsgText} autoFocus />
                                <View style={styles.modalButtons}>
                                    <TouchableOpacity onPress={() => setIsEditMsgModalVisible(false)}><Text style={{ color: GRAY_MID, marginRight: 20 }}>Cancelar</Text></TouchableOpacity>
                                    <TouchableOpacity onPress={() => { editMessage({ messageId: selectedMsg!.id, content: editMsgText }); setIsEditMsgModalVisible(false); }}><Text style={{ fontWeight: 'bold', color: DARK }}>Guardar</Text></TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </Modal>

                    <View style={styles.inputBar}>
                        <TouchableOpacity style={styles.attachBtn} onPress={handleImagePick} disabled={isUploading}>{isUploading ? 
                            <ActivityIndicator size="small" color={DARK} /> : 
                            <Text style={styles.attachIcon}>⊕</Text>}
                        </TouchableOpacity>
                        <TextInput style={styles.input} value={input} onChangeText={setInput} placeholder="Message..." placeholderTextColor="#9ca3af" multiline maxLength={500} />
                        <TouchableOpacity style={[styles.sendBtn, !input.trim() && styles.sendBtnOff]} onPress={handleSend} disabled={!input.trim()}><Text style={styles.sendIcon}>↑</Text></TouchableOpacity>
                    </View>
                </View>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F0FDFA' },
    loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: GRAY_LIGHT },
    messagesList: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
    row: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
    rowOwn: { justifyContent: "flex-end" },
    avatar: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#0F766E', justifyContent: "center", alignItems: "center", marginBottom: 2 },
    avatarText: { color: "#fff", fontSize: 13, fontWeight: "600" },
    bubble: { maxWidth: "75%", borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
    ownBubble: { backgroundColor: '#0F766E', borderBottomRightRadius: 4 },
    otherBubble: { backgroundColor: "#fff", borderBottomLeftRadius: 4, elevation: 2 },
    author: { fontSize: 11, fontWeight: "600", color: '#0F766E', marginBottom: 4 },
    msgText: { fontSize: 15, color: '#0F766E' },
    msgTextOwn: { color: "#fff" },
    msgImage: { width: 200, height: 150, borderRadius: 10, marginBottom: 4 },
    inputBar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 10, backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: GRAY_300, gap: 8, paddingBottom: 30 },
    attachBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#F0FDFA' , justifyContent: "center", alignItems: "center" },
    attachIcon: { fontSize: 20, color: '#0F766E' },
    input: { flex: 1, borderWidth: 1.5, borderColor: '#0d5c55', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, fontSize: 15, color: '#0F766E', backgroundColor: '#F0FDFA'  },
    sendBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#0F766E', justifyContent: "center", alignItems: "center" },
    sendBtnOff: { backgroundColor: '#0d5c55' },
    sendIcon: { color: "#fff", fontSize: 18, fontWeight: "600" },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    modalContent: { width: '80%', backgroundColor: 'white', padding: 20, borderRadius: 15 },
    modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
    modalInput: { borderWidth: 1, borderColor: '#0d5c55', borderRadius: 8, padding: 10, marginBottom: 20 },
    modalButtons: { flexDirection: 'row', justifyContent: 'flex-end' },
    overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0, 0, 0, 0.37)' },
    menuContainer: { position: 'absolute', top: 100, right: 20, alignItems: 'center' },
    menuItem: { marginVertical: 10 },
    menuLabel: { marginRight: 10, fontWeight: '600', color: 'rgba(255, 255, 255, 1.00)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
    iconBtn: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#0d5c55', justifyContent: 'center', alignItems: 'center', elevation: 5 },
});