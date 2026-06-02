import { useAuth } from "@/src/features/auth/presentation/hooks/useAuth";
import { Link } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Image,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function LoginScreen() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const { login, loginWithGoogle, isLoading, error } = useAuth();

    return (
        <View style={styles.container}>
            <View style={styles.loginFormContainer}>
                <Text style={styles.logoText}>PETS-SHOP</Text>

                {error && <Text style={styles.error}>{error}</Text>}

                <TextInput
                    style={styles.input}
                    placeholder="Username"
                    placeholderTextColor="#A9A9A9"
                    value={email}
                    onChangeText={setEmail}
                />

                <TextInput
                    style={styles.input}
                    placeholder="Password"
                    placeholderTextColor="#A9A9A9"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />

                <TouchableOpacity style={styles.button} onPress={() => login({ email, password })}>
                    {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Iniciar Sesión</Text>}
                </TouchableOpacity>

                <View style={styles.rowActions}>
                    <View />
                    <Link href="/(auth)/forgot" style={styles.forgotPassword}>
                        ¿Olvidaste tu contraseña?
                    </Link>
                </View>

                <TouchableOpacity style={[styles.button, styles.googleButton]} onPress={() => loginWithGoogle()}>
                    <Text style={styles.googleButtonText}>Iniciar con Google</Text>
                </TouchableOpacity>

                <View style={styles.registerContainer}>
                    <Text style={styles.registerText}>¿No tienes una cuenta?   </Text>
                    <Link href="/(auth)/register" style={styles.link}>Crea una cuenta</Link>
                </View>
            </View>

            <Image 
                source={require("@/assets/images/descarga.jpg")} 
                style={styles.footerImage}
                resizeMode="cover"
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {flex: 1, backgroundColor: "#F9F9F9" },
    rowActions: { flexDirection: "row", justifyContent: "space-between", width: "100%" },
    loginFormContainer: {
        paddingHorizontal: 30,
        paddingTop: 80,
        alignItems: "center",
    },
    logoText: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#5C3D2E",
        marginBottom: 40,
    },
    input: {
        width: "100%",
        backgroundColor: "#FFFFFF",
        borderRadius: 30,
        paddingVertical: 15,
        paddingHorizontal: 20,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: "#E0E0E0",
    },
    button: {
        backgroundColor: "#E5C1A6",
        borderRadius: 30,
        paddingVertical: 15,
        width: "100%",
        alignItems: "center",
        marginBottom: 15,
    },
    buttonText: {
        color: "#5C3D2E",
        fontWeight: "bold",
    },
    googleButton: {
        backgroundColor: "#5C3D2E",
    },
    googleButtonText: {
        color: "#fff",
        fontWeight: "bold",
    },
    forgotPassword: {
        marginBottom: 20,
        color: "#888",
    },
    registerContainer: {
        flexDirection: "row",
        marginTop: 10,
    },
    registerText: {
        color: "#888",
    },
    link: {
        fontWeight: "bold",
        color: "#5C3D2E",
    },
    error: {
        color: "red",
        marginBottom: 10,
    },
    footerImage: {
        width: "70%",
        height: 220,
        borderRadius: 40,
        alignSelf: "center",
        marginTop: 20,
    }
});