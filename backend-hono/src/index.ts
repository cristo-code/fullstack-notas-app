import { Hono } from 'hono';
import { logger } from 'hono/logger';
import { cors } from 'hono/cors';
import { authMiddleware } from './middlewares/auth.js'; 
import { firestoreDB } from './config/firebase.js';

const app = new Hono<{
  Variables: {
    userId: string;
  }
}>();


app.use('*', logger()); 
app.use('*', cors());   
app.get('/', (c) => {
  return c.text('¡Hola! El servidor del Backend está funcionando 🚀');
});


app.use('/api/*', authMiddleware);


app.post('/api/notas', async (c) => {
  try {
    
    const userId = c.get('userId');
 
    const body = await c.req.json();
    const { titulo, descripcion } = body;

    if (!titulo) {
      return c.json({ error: 'El título es obligatorio' }, 400);
    }

    const nuevaNota = {
      titulo,
      descripcion: descripcion || '',
      usuario_id: userId,
      fecha_creacion: new Date().toISOString(),
      estado: 'pendiente'
    };

    const docRef = await firestoreDB.collection('notas').add(nuevaNota);

    return c.json({ 
      message: 'Nota creada exitosamente', 
      id: docRef.id,
      nota: nuevaNota
    }, 201);

  } catch (error) {
    console.error('Error al crear nota:', error);
    return c.json({ error: 'Error interno del servidor' }, 500);
  }
});


app.get('/api/notas', async (c) => {
  try {
    const userId = c.get('userId'); 

    const snapshot = await firestoreDB.collection('notas')
      .where('usuario_id', '==', userId)
      .get();

    const notas = snapshot.docs.map(doc => ({
      id: doc.id,       
      ...doc.data()     
    }));

    return c.json(notas); 

  } catch (error) {
    console.error('ERROR REAL FIREBASE:', error);
    return c.json({ error: 'Error interno al obtener notas' }, 500);
  }
});

// --- RUTA PARA ELIMINAR NOTAS (DELETE) ---

app.delete('/api/notas/:id', async (c) => {
  try {
    const userId = c.get('userId');
    const noteId = c.req.param('id'); 

    // 1. Buscamos la nota en Firebase
    const docRef = firestoreDB.collection('notas').doc(noteId);
    const doc = await docRef.get();

    // 2. Verificaciones de seguridad
    if (!doc.exists) {
      return c.json({ error: 'Nota no encontrada' }, 404);
    }
    
    // ¡CRÍTICO! Verificamos que la nota sea del usuario que intenta borrarla
    const data = doc.data();
    if (data?.usuario_id !== userId) {
      return c.json({ error: 'No tienes permiso para eliminar esta nota' }, 403);
    }

    // 3. Ejecutamos la eliminación
    await docRef.delete();

    return c.json({ message: 'Nota eliminada correctamente' });

  } catch (error) {
    console.error('Error al eliminar:', error);
    return c.json({ error: 'Error interno del servidor' }, 500);
  }
});

// --- RUTA PARA EDITAR NOTAS (PUT) ---

app.put('/api/notas/:id', async (c) => {
  try {
    const userId = c.get('userId');
    const noteId = c.req.param('id');
    const { titulo, descripcion } = await c.req.json(); // Recibimos los nuevos datos

    const docRef = firestoreDB.collection('notas').doc(noteId);
    const doc = await docRef.get();

    if (!doc.exists) {
      return c.json({ error: 'Nota no encontrada' }, 404);
    }

    // Seguridad: Solo el dueño puede editar
    if (doc.data()?.usuario_id !== userId) {
      return c.json({ error: 'No tienes permiso para editar esta nota' }, 403);
    }

    // Actualizamos solo los campos necesarios
    await docRef.update({
      titulo,
      descripcion: descripcion || '',
      fecha_actualizacion: new Date().toISOString()
    });

    return c.json({ message: 'Nota actualizada correctamente' });

  } catch (error) {
    console.error('Error al editar:', error);
    return c.json({ error: 'Error interno del servidor' }, 500);
  }
});

export default {
  port: 3000,
  fetch: app.fetch,
};

