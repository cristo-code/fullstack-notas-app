import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useRouter, useFocusEffect } from 'expo-router';
import { fetchWithAuth } from '../../config/api';
import { Ionicons } from '@expo/vector-icons'; 

interface Nota {
  id: string;
  titulo: string;
  descripcion: string;
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [notas, setNotas] = useState<Nota[]>([]);
  const [loading, setLoading] = useState(true);


  const cargarNotas = async () => {
    if (!user) return;
    try {
      // Nota: Si quieres que sea silencioso al recargar, puedes quitar el setLoading(true) de aquí
      const res = await fetchWithAuth('/api/notas');
      if (res.ok) {
        const data = await res.json();
        setNotas(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      cargarNotas();
    }, [])
  );

  // --- LÓGICA DE ELIMINAR ---
  const confirmarEliminar = (id: string) => {
    Alert.alert(
      "Eliminar Nota",
      "¿Estás seguro? Esta acción no se puede deshacer.",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Eliminar", 
          style: "destructive", 
          onPress: () => eliminarNota(id) // Si dice sí, borramos
        }
      ]
    );
  };

  const eliminarNota = async (id: string) => {
    try {
      // 1. Optimistic Update: La borramos de la vista inmediatamente para que se sienta rápido
      const notasPrevias = [...notas];
      setNotas(notas.filter(n => n.id !== id));

      // 2. La borramos en el servidor
      const res = await fetchWithAuth(`/api/notas/${id}`, { method: 'DELETE' });
      
      if (!res.ok) {
        // Si falla, revertimos el cambio (volvemos a poner la nota)
        Alert.alert("Error", "No se pudo eliminar la nota");
        setNotas(notasPrevias);
      }
    } catch (error) {
      Alert.alert("Error", "Fallo de conexión");
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mis Notas 📝</Text>
        <Text style={styles.subtitle}>{user?.email}</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#007AFF" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={notas}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No tienes notas aún. ¡Crea una!</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{item.titulo}</Text>
                <Text style={styles.cardBody}>{item.descripcion}</Text>
              </View>
              
              <View style={styles.actions}>
                {/* Botón Editar ✏️ */}
                <TouchableOpacity 
                  onPress={() => router.push({
                    pathname: '/(app)/edit',
                    params: { id: item.id, titulo: item.titulo, descripcion: item.descripcion }
                  })} 
                  style={styles.iconButton}
                >
                  <Ionicons name="pencil-outline" size={24} color="#007AFF" />
                </TouchableOpacity>

                {/* Botón Eliminar 🗑️ */}
                <TouchableOpacity onPress={() => confirmarEliminar(item.id)} style={styles.iconButton}>
                  <Ionicons name="trash-outline" size={24} color="#FF3B30" />
                </TouchableOpacity>
              </View>
            </View>
          )}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      )}

      {/* Botón Flotante (+) */}
      <TouchableOpacity style={styles.fab} onPress={() => router.push('/(app)/create')}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Salir</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 50, backgroundColor: '#f0f2f5' },
  header: { marginBottom: 20 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#333' },
  subtitle: { fontSize: 16, color: '#666' },
  emptyText: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#999', fontStyle: 'italic' },
  
  // Tarjeta mejorada con Flexbox para poner el icono a la derecha
  card: { 
    backgroundColor: 'white', 
    padding: 15, 
    borderRadius: 12, 
    marginBottom: 10, 
    shadowColor: "#000", 
    shadowOpacity: 0.1, 
    elevation: 3,
    flexDirection: 'row', // <--- Pone texto e icono lado a lado
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  cardContent: { flex: 1, marginRight: 10 }, // El texto ocupa el espacio disponible
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 5 },
  cardBody: { fontSize: 14, color: '#555' },
  
  deleteButton: { padding: 5 }, // Área de toque para el dedo

  logoutButton: { position: 'absolute', top: 50, right: 20 },
  logoutText: { color: '#FF3B30', fontWeight: 'bold' },
  fab: {
    position: 'absolute', bottom: 30, right: 20,
    backgroundColor: '#007AFF', width: 60, height: 60, borderRadius: 30,
    justifyContent: 'center', alignItems: 'center',
    elevation: 5, shadowColor: '#000', shadowOpacity: 0.3, shadowOffset: { width: 0, height: 2 }
  },
  fabText: { color: 'white', fontSize: 30, marginTop: -3 },
  actions: {
    flexDirection: 'row', 
    alignItems: 'center',
  },
  iconButton: {
    padding: 8,
    marginLeft: 5,
  }
});