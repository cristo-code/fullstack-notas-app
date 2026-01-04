import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router'; // Para recibir los datos de la nota
import { fetchWithAuth } from '../../config/api';

export default function EditNote() {
  const router = useRouter();
  // Recibimos los datos que nos pasa el Dashboard
  const params = useLocalSearchParams(); 
  
  const [titulo, setTitulo] = useState(params.titulo as string);
  const [descripcion, setDescripcion] = useState(params.descripcion as string);
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    if (!titulo.trim()) {
      Alert.alert('Error', 'El título es obligatorio');
      return;
    }

    try {
      setLoading(true);
      // OJO: Usamos PUT y la URL incluye el ID
      const res = await fetchWithAuth(`/api/notas/${params.id}`, {
        method: 'PUT',
        body: JSON.stringify({ titulo, descripcion }),
      });

      if (res.ok) {
        Alert.alert('¡Éxito!', 'Nota actualizada');
        router.back(); // Volver al Dashboard
      } else {
        Alert.alert('Error', 'No se pudo actualizar');
      }
    } catch (error) {
      Alert.alert('Error', 'Fallo de conexión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Editar Nota ✏️</Text>

      <Text style={styles.label}>Título</Text>
      <TextInput
        style={styles.input}
        value={titulo}
        onChangeText={setTitulo}
      />

      <Text style={styles.label}>Descripción</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={descripcion}
        onChangeText={setDescripcion}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />

      <TouchableOpacity 
        style={[styles.button, loading && styles.buttonDisabled]} 
        onPress={handleUpdate}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Guardar Cambios</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.back()} style={styles.cancelButton}>
         <Text style={styles.cancelText}>Cancelar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60, backgroundColor: '#f5f5f5' },
  header: { fontSize: 28, fontWeight: 'bold', marginBottom: 30, color: '#333' },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 5, color: '#555' },
  input: { backgroundColor: 'white', padding: 15, borderRadius: 10, marginBottom: 20, borderWidth: 1, borderColor: '#ddd', fontSize: 16 },
  textArea: { height: 100 },
  button: { backgroundColor: '#007AFF', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  cancelButton: { marginTop: 15, alignItems: 'center' },
  cancelText: { color: '#FF3B30', fontSize: 16 },
});