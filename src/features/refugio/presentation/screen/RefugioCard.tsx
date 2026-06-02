import { useAuthStore } from "@/src/features/auth/presentation/store/authStore";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { RefugioCardProps } from "../../domain/entities/Refugio";

export default function RefugioCard({ refugio, onPress, onDelete }: RefugioCardProps) {
    const router = useRouter();
    const user = useAuthStore((s) => s.user);
    const canEdit = user?.rol === "refugio";

    const handleDelete = () => {
        Alert.alert(
            "Eliminar refugio",
            `¿Estás seguro de que deseas eliminar "${refugio.nombre}"?`,
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Eliminar",
                    style: "destructive",
                    onPress: () => onDelete?.(refugio.id),
                },
            ]
        );
    };

    const renderRightActions = () => (
        <TouchableOpacity
            style={styles.swipeDelete}
            onPress={handleDelete}
            activeOpacity={0.8}
        >
            <Ionicons name="trash-outline" size={22} color="#fff" />
            <Text style={styles.swipeDeleteText}>Eliminar</Text>
        </TouchableOpacity>
    );

    return (
        <Swipeable renderRightActions={canEdit && onDelete ? renderRightActions : undefined}>
            <TouchableOpacity
                activeOpacity={0.95}
                onPress={() => onPress?.()}
                style={styles.tarjeta}
            >
                <View style={styles.header}>
                    <Text style={styles.titulo}>{refugio.nombre}</Text>
                    {canEdit && (
                        <View style={styles.actions}>
                            <TouchableOpacity
                                onPress={() =>
                                    router.push(`/(refugio)/refugio/EditRefugio?id=${refugio.id}` as any)
                                }
                            >
                                <Ionicons
                                    name="pencil-outline"
                                    size={20}
                                    color="#3B82F6"
                                    style={{ marginRight: 15 }}
                                />
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                <Text style={styles.subtitulo}>
                    NIT: {refugio.nit || "No disponible"}
                </Text>

                <View style={styles.infoContainer}>
                    <View style={styles.infoBadge}>
                        <Ionicons name="location-outline" size={14} color="#6B7280" />
                        <Text style={styles.textoInfo}>
                            {refugio.latitud && refugio.longitud
                                ? `${Number(refugio.latitud).toFixed(2)}, ${Number(refugio.longitud).toFixed(2)}`
                                : "Sin ubicación"}
                        </Text>
                    </View>
                    <View style={styles.infoBadge}>
                        <Ionicons name="mail-outline" size={14} color="#6B7280" />
                        <Text style={styles.textoInfo}>{refugio.email}</Text>
                    </View>
                </View>
            </TouchableOpacity>
        </Swipeable>
    );
}

const styles = StyleSheet.create({
    tarjeta: {
        backgroundColor: "#FFFFFF",
        padding: 20,
        borderRadius: 24,
        margin: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
        borderWidth: 1,
        borderColor: "#F3F4F6",
        overflow: "hidden",
    },
    swipeDelete: {
        backgroundColor: '#EF4444',
        justifyContent: 'center',
        alignItems: 'center',
        width: 80,
        borderRadius: 24,
        margin: 10,
        marginLeft: 0,
        gap: 4,
    },
    swipeDeleteText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '700',
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },
    actions: { flexDirection: "row" },
    titulo: { fontSize: 20, fontWeight: "800", color: "#1A3A5C", flex: 1 },
    subtitulo: { fontSize: 14, color: "#6B7280", fontWeight: "600" },
    infoContainer: { marginTop: 15 },
    infoBadge: { flexDirection: "row", alignItems: "center", marginTop: 5 },
    textoInfo: { fontSize: 13, color: "#6B7280", marginLeft: 6 },
});