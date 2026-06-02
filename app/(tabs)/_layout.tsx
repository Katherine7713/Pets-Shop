import { HapticTab } from '@/components/haptic-tab';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/src/features/auth/presentation/hooks/useAuth';
import { Tabs, useRouter } from 'expo-router';
import LottieView from "lottie-react-native";
import React, { useRef } from 'react';
import { Animated, Dimensions, Image, PanResponder, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const DARK = "#202A36";
const GRAY_MID = "#6b7280";
const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const BUTTON_SIZE = 75;

export default function TabLayout() {
    const { logout } = useAuth();
    const colorScheme = useColorScheme();
    const router = useRouter();
    const lottieRef = useRef<LottieView>(null);

    const position = useRef(new Animated.ValueXY({
        x: SCREEN_W - BUTTON_SIZE - 20,
        y: SCREEN_H - BUTTON_SIZE - 100,
    })).current;

    const lastPosition = useRef({
        x: SCREEN_W - BUTTON_SIZE - 20,
        y: SCREEN_H - BUTTON_SIZE - 100,
    });

    const dragStartTime = useRef(0);

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (_, g) =>
                Math.abs(g.dx) > 2 || Math.abs(g.dy) > 2,

            onPanResponderGrant: () => {
                dragStartTime.current = Date.now();
                position.stopAnimation();
            },

            onPanResponderMove: (_, g) => {
                position.setValue({
                    x: Math.max(0, Math.min(lastPosition.current.x + g.dx, SCREEN_W - BUTTON_SIZE)),
                    y: Math.max(0, Math.min(lastPosition.current.y + g.dy, SCREEN_H - BUTTON_SIZE)),
                });
            },

            onPanResponderRelease: (_, g) => {
                const moved = Math.abs(g.dx) > 5 || Math.abs(g.dy) > 5;
                const quick = Date.now() - dragStartTime.current < 150;

                if (!moved || quick) {
                    lottieRef.current?.play();
                    setTimeout(() => router.push('/(chat)/chatia/chat-ia'), 500);
                    return;
                }

                const finalY = Math.max(60, Math.min(lastPosition.current.y + g.dy, SCREEN_H - BUTTON_SIZE - 60));
                const snapX = lastPosition.current.x + g.dx + BUTTON_SIZE / 2 < SCREEN_W / 2
                    ? 10
                    : SCREEN_W - BUTTON_SIZE - 10;

                Animated.spring(position, {
                    toValue: { x: snapX, y: finalY },
                    useNativeDriver: false,
                    friction: 7,
                    tension: 100,
                }).start(() => {
                    lastPosition.current = { x: snapX, y: finalY };
                });
            },
        })
    ).current;

    return (
        <>
            <Tabs
                screenOptions={{
                    tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
                    headerShown: false,
                    tabBarButton: HapticTab,
                    tabBarHideOnKeyboard: true,
                }}
            >
                <Tabs.Screen
                    name="index"
                    options={{
                        title: 'Pets',
                        headerShown: true,
                        tabBarIcon: ({ focused }) => (
                            <Image
                                source={require("../../assets/icons/pets.png")}
                                style={{ width: 24, height: 24, opacity: focused ? 1 : 0.6 }}
                            />
                        ),
                        headerTitle: () => (
                            <View style={styles.headerTitle}>
                                <Text style={styles.brand}>🐾  PETS-SHOP  🐾</Text>
                            </View>
                        ),
                        headerRight: () => (
                            <TouchableOpacity onPress={logout} style={styles.logoutBtn} activeOpacity={0.7}>
                                <LottieView
                                    source={require('../../src/features/animations/infrastructure/lotties/Exit.json')}
                                    autoPlay
                                    loop
                                    style={{ width: '100%', height: '100%' }}
                                />
                            </TouchableOpacity>
                        ),
                    }}
                />
                <Tabs.Screen
                    name="Refugio"
                    options={{
                        title: 'Refugios',
                        headerShown: true,
                        tabBarIcon: ({ focused }) => (
                            <Image
                                source={require("../../assets/icons/shelter.png")}
                                style={{ width: 24, height: 24, opacity: focused ? 1 : 0.6 }}
                            />
                        ),
                        headerTitle: () => (
                            <View style={styles.headerTitler}>
                                <Text style={styles.brandr}>    🐾  REFUGIOS  🐾</Text>
                            </View>
                        ),
                    }}
                />
                <Tabs.Screen
                    name="MapaRefugios"
                    options={{
                        title: 'Mapa Refugios',
                        tabBarIcon: ({ focused }) => (
                            <Image
                                source={require("../../assets/icons/map.png")}
                                style={{ width: 24, height: 24, opacity: focused ? 1 : 0.6 }}
                            />
                        ),
                        headerShown: true,
                        headerTitle: () => (
                            <View style={styles.headerTitlerm}>
                                <Text style={styles.brandrm}>    🐾  MAPA - REFUGIOS  🐾</Text>
                            </View>
                        ),
                    }}
                />
                <Tabs.Screen
                    name="Chat"
                    options={{
                        title: 'Chat',
                        tabBarIcon: ({ focused }) => (
                            <Image
                                source={require("../../assets/icons/chat.png")}
                                style={{ width: 24, height: 24, opacity: focused ? 1 : 0.6 }}
                            />
                        ),
                        headerShown: true,
                        headerTitle: () => (
                            <View style={styles.headerTitlerm}>
                                <Text style={styles.brandrm}>    🐾  CHAT - REFUGIOS  🐾</Text>
                            </View>
                        ),
                    }}
                />
                <Tabs.Screen
                    name="Adopcion"
                    options={{
                        title: 'Adopción',
                        tabBarIcon: ({ focused }) => (
                            <Image
                                source={require("../../assets/icons/adopcion.png")}
                                style={{ width: 24, height: 24, opacity: focused ? 1 : 0.6 }}
                            />
                        ),
                        headerShown: false,
                        headerTitle: () => (
                            <View style={styles.headerTitlerm}>
                                <Text style={styles.brandrm}>    🐾  ADOPCIONES  🐾</Text>
                            </View>
                        ),
                    }}
                />

                <Tabs.Screen
                    name="chat"
                    options={{
                        href: null,
                    }}
                />
            </Tabs>

            <Animated.View
                style={[styles.floatingButton, { left: position.x, top: position.y }]}
                {...panResponder.panHandlers}
            >
                <LottieView
                    ref={lottieRef}
                    source={require('../../src/features/animations/infrastructure/lotties/Blue Button.json')}
                    style={{ width: BUTTON_SIZE, height: BUTTON_SIZE }}
                    loop
                    autoPlay
                />
                <Image
                    source={require('../../assets/icons/pets-ia.png')}
                    style={styles.lottieIcon}
                />
            </Animated.View>
        </>
    );
}

const styles = StyleSheet.create({
    headerTitle: { alignItems: "center" },
    brand: { fontSize: 18, fontWeight: "600", color: DARK, letterSpacing: -0.3 },
    headerTitler: { alignItems: "center" },
    brandr: { fontSize: 18, fontWeight: "600", color: DARK, letterSpacing: -0.3 },
    headerTitlerm: { alignItems: "center" },
    brandrm: { fontSize: 18, fontWeight: "600", color: DARK, letterSpacing: -0.3 },
    tagline: { fontSize: 9, fontWeight: "600", color: GRAY_MID, letterSpacing: 2, marginTop: 1 },
    logoutBtn: { marginRight: 10, height: 40, width: 40 },
    logoutText: { fontSize: 13, fontWeight: "500", color: DARK },
    chatHeaderTitle: { alignItems: "center" },
    chatTitle: { fontSize: 17, fontWeight: "600", color: DARK, letterSpacing: -0.3 },
    floatingButton: { position: 'absolute', width: BUTTON_SIZE, height: BUTTON_SIZE, borderRadius: BUTTON_SIZE / 2, justifyContent: 'center', alignItems: 'center', backgroundColor: 'transparent', elevation: 25, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 6 },
    lottieIcon: { position: 'absolute', width: 50, height: 50, resizeMode: 'contain' },
});