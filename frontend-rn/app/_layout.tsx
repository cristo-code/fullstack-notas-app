import { Slot, useRouter, useSegments } from "expo-router";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { View, ActivityIndicator } from "react-native";
import { useEffect } from "react";

// Este componente es el "Guardia" que vigila la navegación
function InitialLayout() {
  const { user, isLoading } = useAuth();
  const segments = useSegments(); 
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return; 

    const inAuthGroup = segments[0] === '(app)'; 

    if (user && !inAuthGroup) {
      // Si hay usuario y NO estamos en la zona privada -> Mandar a Mis Notas
      router.replace('/(app)');
    } else if (!user && inAuthGroup) {
      router.replace('/');
    }
  }, [user, segments, isLoading]);

  // Mientras se verifica el estado inicial, mostramos un cargando
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return <Slot />;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <InitialLayout />
    </AuthProvider>
  );
}