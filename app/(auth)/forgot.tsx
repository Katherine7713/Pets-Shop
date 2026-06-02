import { useForgotPassword } from "@/src/features/auth/presentation/hooks/useForgot";
import { router } from "expo-router";
import LottieView from "lottie-react-native";
import { useState } from "react";
import {
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

export default function Forgot() {
    const [email, setEmail] = useState('');
    const [success, setSuccess] = useState(false);
    const forgotPassword = useForgotPassword();

    const handleSend = async () => {
        if (!email) {
            Alert.alert("Campo requerido", "Ingresa tu correo electrónico.");
            return;
        }
        try {
            await forgotPassword.mutateAsync(email);
            setSuccess(true);
        } catch (err: any) {
            Alert.alert("Error", err.message);
        }
    };

    if (success) {
        return (
            <View style={styles.successContainer}>
                <LottieView
                    source={require("../../src/features/animations/infrastructure/lotties/mail.json")}
                    loop={false}
                    autoPlay
                    style={styles.successAnimation}
                />
                <Text style={styles.successTitle}>¡Email enviado!</Text>
                <Text style={styles.successText}>
                    Revisa tu bandeja de entrada en <Text style={{ fontWeight: "700" }}>{email}</Text>.
                </Text>
                <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
                    <Text style={styles.link}>← Volver al inicio de sesión</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : "height"}>
            <ScrollView contentContainerStyle={styles.contenedor} keyboardShouldPersistTaps="handled">
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Text style={styles.backText}>Volver</Text>
                </TouchableOpacity>

                <View style={styles.header}>
                    <Text style={styles.headerT}>¿Olvidaste tu contraseña?</Text>
                    <Image 
                        source={require("@/assets/images/catf.png")} 
                        style={styles.footerImage}
                        resizeMode="cover"
                    />
                </View>

                <View style={styles.form}>
                    <Text style={styles.successTextPrompt}>
                        Te enviaremos un correo con las instrucciones.
                    </Text>

                    <TextInput
                        style={styles.nativeInput}
                        placeholder="Ingresa tu correo"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />

                    <TouchableOpacity style={styles.mainButton} onPress={handleSend} disabled={forgotPassword.isPending}>
                        <Text style={styles.buttonText}>
                            {forgotPassword.isPending ? "Enviando..." : "Enviar instrucciones"}
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    contenedor: { flex: 1, padding: 20, justifyContent: "center", backgroundColor: "#F9F9F9" },
    backBtn: { alignSelf: "flex-start", marginBottom: 10 },
    backText: { fontSize: 14, color: '#5C3D2E', fontWeight: '600' },
    header: { alignItems: "center", marginBottom: 30 },
    headerT: { fontSize: 20, fontWeight: '800', color: "#001F3F" },
    form: { gap: 12 },
    nativeInput: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 15, fontSize: 16},
    mainButton: { backgroundColor: "#E5C1A6", padding: 15, borderRadius: 8, alignItems: 'center' },
    buttonText: { color: "#fff", fontWeight: 'bold' },
    successContainer: { flex: 1, padding: 20, justifyContent: "center", alignItems: "center" },
    successTitle: { fontSize: 20, fontWeight: '800', color: "#001F3F", marginBottom: 10 },
    successText: { fontSize: 14, color: "#666", textAlign: 'center', marginBottom: 30 },
    successAnimation: { width: 150, height: 150 },
    successTextPrompt: { fontSize: 14, color: "#666", textAlign: 'center' },
    link: { fontSize: 14, color: '#5C3D2E', fontWeight: '600' },
    footerImage: { width: "70%", height: 220,borderRadius: 40,alignSelf: "center",marginTop: 20,}
});