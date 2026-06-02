import { useAuth } from "@/src/features/auth/presentation/hooks/useAuth";
import { Picker } from "@react-native-picker/picker";
import { router } from "expo-router";
import LottieView from "lottie-react-native";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function RegisterScreen() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [username, setUsername] = useState("");
    const [rol, setRole] = useState<"cliente" | "refugio">("cliente");
    const [success, setSuccess] = useState(false);
    const { register, isLoading, error } = useAuth();

    const handleRegister = async () => {
        console.log("⚡ handleRegister llamado", { email, password, username, rol });

        if (!email || !password || !confirmPassword || !username) {
            console.log("❌ Validación fallida");
            Alert.alert("Error", "Todos los campos son obligatorios.");
            return;
        }

        try {
            console.log("📡 Llamando register...");
            await register({ email, password, username, rol });
            console.log("✅ Register exitoso");
            setSuccess(true);
        } catch (err: any) {
            console.log("💥 Error:", err);
            Alert.alert("Error al registrarse", err?.message ?? "Error desconocido");
        }
    };

    if (success) {
        return (
            <View style={styles.successContainer}>
                <View style={styles.successCard}>
                    <LottieView
                        source={require("../../src/features/animations/infrastructure/lotties/Mail BoxLetter Box.json")}
                        loop={false}
                        autoPlay
                        style={styles.successAnimation}
                    />
                    <Text style={styles.successTitle}>¡Revisa tu email!</Text>
                    <Text style={styles.successText}>Te enviamos un link de confirmación a {email}.</Text>
                    <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
                        <Text style={styles.link}>← Volver al login</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <KeyboardAvoidingView style={{ flex: 1, width: "100%" }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
                <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                    <Text style={styles.title}>Register</Text>
                    {error && <Text style={styles.error}>{error}</Text>}

                    <View style={styles.inputContainer}>
                        <TextInput style={styles.input} placeholder="Username" placeholderTextColor="#A9A9A9" value={username} onChangeText={setUsername} autoCapitalize="none" />
                    </View>

                    <View style={styles.inputContainer}>
                        <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#A9A9A9" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
                    </View>

                    <View style={styles.inputContainer}>
                        <TextInput style={styles.input} placeholder="Password" placeholderTextColor="#A9A9A9" value={password} onChangeText={setPassword} secureTextEntry />
                    </View>

                    <View style={styles.inputContainer}>
                        <TextInput style={styles.input} placeholder="Confirmar contraseña" placeholderTextColor="#A9A9A9" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />
                    </View>

                    <View style={styles.pickerContainer}>
                        <Picker selectedValue={rol} onValueChange={(v) => setRole(v)} style={styles.picker}>
                            <Picker.Item label="Cliente" value="cliente" />
                            <Picker.Item label="Refugio" value="refugio" />
                        </Picker>
                    </View>

                    <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={isLoading}>
                        {isLoading ? <ActivityIndicator color="#5C3D2E" /> : <Text style={styles.buttonText}>Crear cuenta</Text>}
                    </TouchableOpacity>

                    <View style={styles.loginContainer}>
                        <Text style={styles.loginText}>¿Ya tienes una cuenta?   </Text>
                        <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
                            <Text style={styles.link}>Inicia sesión</Text>
                        </TouchableOpacity>
                    </View>
                    <Image 
                        source={require("@/assets/images/cat.png")} 
                        style={styles.footerImage}
                        resizeMode="cover"
                    />
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F9F9F9", padding: 30 },
    scroll: { flexGrow: 1, justifyContent: "center" },
    title: { fontSize: 32, fontWeight: "bold", color: "#5C3D2E", marginBottom: 30, textAlign: "center" },
    inputContainer: { width: "100%", marginBottom: 10 },
    input: { width: "100%", backgroundColor: "#FFFFFF", borderRadius: 30, paddingVertical: 14, paddingHorizontal: 25, borderWidth: 1, borderColor: "#E0E0E0"},
    pickerContainer: { width: "100%", backgroundColor: "#FFFFFF", borderRadius: 30, borderWidth: 1, borderColor: "#E0E0E0", marginBottom: 15, height: 60, justifyContent: "center"},
    picker: { color: "#5C3D2E" },
    button: { backgroundColor: "#E5C1A6", borderRadius: 30, paddingVertical: 18, width: "100%", alignItems: "center", marginTop: 10},
    buttonText: { color: "#5C3D2E", fontWeight: "bold", fontSize: 16 },
    error: { color: "#ff4d4d", marginBottom: 15, textAlign: "center" },
    loginContainer: { flexDirection: "row", marginTop: 20, justifyContent: "center" },
    loginText: { color: "#888", fontSize: 14 },
    link: { fontWeight: "bold", color: "#5C3D2E", fontSize: 14, textDecorationLine: "underline" },
    successContainer: { flex: 1, padding: 20, justifyContent: "center", alignItems: "center" },
    successCard: { alignItems: "center" },
    successAnimation: { width: 200, height: 200 },
    successTitle: { fontSize: 24, fontWeight: "bold", color: "#5C3D2E", marginTop: 20 },
    successText: { color: "#888", textAlign: "center", marginVertical: 20 },
    footerImage: { width: "70%", height: 160, borderRadius: 40,alignSelf: "center", marginTop: 20 }
});