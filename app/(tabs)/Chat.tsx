import { Room } from "@/src/features/chat/domain/entities/Message";
import { useRooms } from "@/src/features/chat/presentation/hooks/useRooms";
import { useRouter } from "expo-router";
import LottieView from 'lottie-react-native';
import { useRef, useState } from "react";

import {
    ActivityIndicator,
    FlatList,
    Modal,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function RoomsScreen() {
    const { rooms, isLoading, createRoom, isCreating, createError } = useRooms();
    const router = useRouter();
    const [modalVisible, setModalVisible] = useState(false);
    const [roomName, setRoomName] = useState("");
    const lottieRef = useRef(null);
    const [showConfetti, setShowConfetti] = useState(false);

    const handleCreate = () => {
        if (!roomName.trim() || isCreating) return;
        createRoom(roomName.trim(), {
            onSuccess: () => {
                setRoomName("");
                setModalVisible(false);
                setShowConfetti(true);
                setTimeout(() => {
                    setShowConfetti(false);
                }, 3000);
            },
        });
    };

    const renderRoom = ({ item }: { item: Room }) => {
        return (
            <TouchableOpacity
                style={styles.roomItem}
                onPress={() => router.push({ pathname: "/chat/[roomId]", params: { roomId: item.id } })}
                activeOpacity={0.7}
            >
                <View style={styles.roomAvatar}>
                    <Text style={styles.roomAvatarText}>
                        {item.name.charAt(0).toUpperCase()}
                    </Text>
                </View>

                <View style={styles.roomInfo}>
                    <Text style={styles.roomName}>{item.name}</Text>
                    <Text style={styles.roomDate}>
                        {item.createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </Text>
                </View>

                <Text style={styles.roomChevron}>›</Text>
            </TouchableOpacity>
        );
    };

    if (isLoading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color={DARK} />
                <Text style={styles.loadingText}>Loading rooms...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {showConfetti && (
                <LottieView
                    ref={lottieRef}
                    source={require('../../src/features/animations/infrastructure/lotties/CONFETTI.json')}
                    autoPlay
                    loop={false}
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        zIndex: 1000,
                    }}
                />
            )}
            <View style={styles.subheader}>
                <Text style={styles.subheaderLabel}>CANALES</Text>
                <Text style={styles.subheaderCount}>{rooms.length}</Text>
            </View>

            <FlatList
                data={rooms}
                keyExtractor={(r) => r.id}
                renderItem={renderRoom}
                contentContainerStyle={rooms.length === 0 ? { flex: 1 } : { paddingBottom: 100 }}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
                ListEmptyComponent={
                    <View style={styles.centered}>
                        <Text style={styles.emptyIcon}>✦</Text>
                        <Text style={styles.emptyTitle}>No channels yet</Text>
                        <Text style={styles.emptySubtitle}>Create one to start chatting</Text>
                    </View>
                }
            />

            <TouchableOpacity
                style={styles.fab}
                onPress={() => setModalVisible(true)}
                activeOpacity={0.85}
            >
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>

            <Modal
                visible={modalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.overlay}>
                    <TouchableOpacity
                        style={StyleSheet.absoluteFill}
                        onPress={() => setModalVisible(false)}
                    />
                    <View style={styles.dialog}>
                        <Text style={styles.dialogLabel}>Nuevo Canal</Text>
                        <Text style={styles.dialogTitle}>Nombre del canal</Text>

                        {createError && (
                            <View style={styles.errorBox}>
                                <Text style={styles.errorText}>{createError}</Text>
                            </View>
                        )}

                        <TextInput
                            style={styles.dialogInput}
                            placeholder="e.g. general, team-updates"
                            placeholderTextColor="#9ca3af"
                            value={roomName}
                            onChangeText={setRoomName}
                            autoFocus
                            maxLength={50}
                        />

                        <View style={styles.dialogActions}>
                            <TouchableOpacity
                                style={styles.dialogCancel}
                                onPress={() => setModalVisible(false)}
                            >
                                <Text style={styles.dialogCancelText}>Cancelar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.dialogCreate, isCreating && { opacity: 0.6 }]}
                                onPress={handleCreate}
                                disabled={isCreating}
                            >
                                {isCreating ? (
                                    <ActivityIndicator color="#fff" size="small" />
                                ) : (
                                    <Text style={styles.dialogCreateText}>Crear</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const DARK = "#3c8df0";
const GRAY_MID = "#6b7280";
const GRAY_LIGHT = "#f3f4f6";
const GRAY_300 = "#d1d5db";

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: GRAY_LIGHT },
    subheader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingVertical: 14, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: GRAY_300 },
    subheaderLabel: { fontSize: 10, fontWeight: "600", color: GRAY_MID, letterSpacing: 2 },
    subheaderCount: { fontSize: 12, fontWeight: "600", color: "#fff", backgroundColor: DARK, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 100, overflow: "hidden" },
    centered: { flex: 1, justifyContent: "center", alignItems: "center", gap: 8 },
    loadingText: { color: GRAY_MID, fontSize: 14, marginTop: 8 },
    emptyIcon: { fontSize: 32, color: GRAY_300, marginBottom: 8 },
    emptyTitle: { fontSize: 18, fontWeight: "600", color: DARK },
    emptySubtitle: { fontSize: 14, color: GRAY_MID },
    roomItem: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingVertical: 16, backgroundColor: "#fff", gap: 14 },
    roomAvatar: { width: 44, height: 44, borderRadius: 12, backgroundColor: DARK, justifyContent: "center", alignItems: "center" },
    roomAvatarText: { color: "#fff", fontSize: 18, fontWeight: "600" },
    roomInfo: { flex: 1 },
    roomName: { fontSize: 16, fontWeight: "600", color: DARK },
    roomDate: { fontSize: 12, color: GRAY_MID, marginTop: 2 },
    roomChevron: { fontSize: 22, color: GRAY_300, fontWeight: "300" },
    separator: { height: 1, backgroundColor: GRAY_LIGHT, marginLeft: 78 },
    fab: { position: "absolute", right: 20, bottom: 28, backgroundColor: DARK, width: 56, height: 56, borderRadius: 28, justifyContent: "center", alignItems: "center", shadowColor: DARK, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 },
    fabText: { color: "#fff", fontSize: 28, lineHeight: 32 },
    overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end", padding: 16 },
    dialog: { backgroundColor: "#fff", borderRadius: 24, padding: 28, marginBottom: 8 },
    dialogLabel: { fontSize: 10, fontWeight: "600", color: GRAY_MID, letterSpacing: 2, marginBottom: 8 },
    dialogTitle: { fontSize: 20, fontWeight: "400", color: "#006eff", letterSpacing: -1, lineHeight: 36 },
    errorBox: { backgroundColor: "#fef2f2", borderRadius: 10, padding: 12, marginBottom: 12, borderLeftWidth: 3, borderLeftColor: "#ef4444" },
    errorText: { color: "#dc2626", fontSize: 13 },
    dialogInput: { borderWidth: 1.5, borderColor: GRAY_300, borderRadius: 12, padding: 14, fontSize: 15, color: DARK, marginBottom: 20 },
    dialogActions: { flexDirection: "row", gap: 10 },
    dialogCancel: { flex: 1, paddingVertical: 14, borderRadius: 100, backgroundColor: GRAY_300, alignItems: "center" },
    dialogCancelText: { color: "#374151", fontWeight: "500", fontSize: 15 },
    dialogCreate: { flex: 1, paddingVertical: 14, borderRadius: 100, backgroundColor: DARK, alignItems: "center" },
    dialogCreateText: { color: "#fff", fontWeight: "600", fontSize: 15 },
});