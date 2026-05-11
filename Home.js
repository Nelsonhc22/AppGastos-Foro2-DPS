import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  FlatList, StyleSheet, Alert, ScrollView
} from 'react-native';
import { auth, db } from './firebaseConfig';
import { signOut } from 'firebase/auth';
// ¡AQUÍ AGREGUÉ doc y deleteDoc!
import { collection, addDoc, query, where, onSnapshot, doc, deleteDoc } from 'firebase/firestore';

const CATEGORIAS = ['Comida', 'Transporte', 'Salud', 'Entretenimiento', 'Educación', 'Otro'];

export default function Home({ navigation }) {
  const [nombre, setNombre]       = useState('');
  const [monto, setMonto]         = useState('');
  const [categoria, setCategoria] = useState('Otro');
  const [fecha, setFecha]         = useState(new Date().toLocaleDateString('es-SV'));
  const [gastos, setGastos]       = useState([]);
  const [filtro, setFiltro]       = useState('Todos');
  const [total, setTotal]         = useState(0);

  useEffect(() => {
    const q = query(
      collection(db, 'gastos'),
      where('userId', '==', auth.currentUser.uid)
    );
    const unsub = onSnapshot(q, (snapshot) => {
      let lista = [];
      let suma  = 0;
      snapshot.forEach((doc) => {
        const d = { ...doc.data(), id: doc.id };
        lista.push(d);
        suma += parseFloat(d.monto) || 0;
      });
      lista.sort((a, b) => (b.creadoEn || 0) - (a.creadoEn || 0));
      setGastos(lista);
      setTotal(suma);
    });
    return () => unsub();
  }, []);

  const guardarGasto = async () => {
    if (!nombre.trim() || !monto.trim()) {
      return Alert.alert('Error', 'El nombre y el monto son obligatorios');
    }
    if (isNaN(parseFloat(monto)) || parseFloat(monto) <= 0) {
      return Alert.alert('Error', 'Ingresa un monto válido mayor a 0');
    }
    try {
      await addDoc(collection(db, 'gastos'), {
        nombre:    nombre.trim(),
        monto:     parseFloat(monto),
        categoria,
        fecha,
        userId:    auth.currentUser.uid,
        creadoEn:  Date.now(),
      });
      setNombre('');
      setMonto('');
      setCategoria('Otro');
      setFecha(new Date().toLocaleDateString('es-SV'));
    } catch (e) {
      Alert.alert('Error', 'No se pudo guardar el gasto');
    }
  };

  const eliminarGasto = (id) => {
    Alert.alert('Eliminar gasto', '¿Estás seguro de que quieres borrar esto?', [
      { text: 'Cancelar', style: 'cancel' },
      { 
        text: 'Borrar', 
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteDoc(doc(db, 'gastos', id));
          } catch (error) {
            Alert.alert('Error', 'No se pudo eliminar');
          }
        }
      }
    ]);
  };

  const cerrarSesion = () => {
    Alert.alert('Cerrar sesión', '¿Estás seguro?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Salir', style: 'destructive',
        onPress: () => signOut(auth).then(() => navigation.replace('Login')),
      },
    ]);
  };

  const gastosFiltrados = filtro === 'Todos'
    ? gastos
    : gastos.filter(g => g.categoria === filtro);

  const totalFiltrado = gastosFiltrados.reduce(
    (acc, g) => acc + (parseFloat(g.monto) || 0), 0
  );

  return (
    <View style={styles.container}>

      <View style={styles.header}>
        <Text style={styles.headerTitulo}>Mis Gastos</Text>
        <TouchableOpacity onPress={cerrarSesion}>
          <Text style={styles.logoutBtn}>Salir</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.totalBox}>
        <Text style={styles.totalLabel}>
          {filtro === 'Todos' ? 'Total acumulado' : `Total · ${filtro}`}
        </Text>
        <Text style={styles.totalMonto}>${totalFiltrado.toFixed(2)}</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>

        <View style={styles.card}>
          <Text style={styles.cardTitulo}>Agregar gasto</Text>

          <TextInput
            placeholder="¿En qué gastaste?"
            style={styles.input}
            value={nombre}
            onChangeText={setNombre}
          />
          <TextInput
            placeholder="Monto ($)"
            style={styles.input}
            keyboardType="numeric"
            value={monto}
            onChangeText={setMonto}
          />
          <TextInput
            placeholder="Fecha (dd/mm/aaaa)"
            style={styles.input}
            value={fecha}
            onChangeText={setFecha}
          />

          <Text style={styles.labelCat}>Categoría:</Text>
          <View style={styles.categoriaRow}>
            {CATEGORIAS.map(cat => (
              <TouchableOpacity
                key={cat}
                style={[styles.catChip, categoria === cat && styles.catChipActivo]}
                onPress={() => setCategoria(cat)}
              >
                <Text style={[styles.catTexto, categoria === cat && styles.catTextoActivo]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.botonAgregar} onPress={guardarGasto}>
            <Text style={styles.botonTexto}>+ Agregar Gasto</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitulo}>Filtrar por categoría</Text>
          <View style={styles.categoriaRow}>
            {['Todos', ...CATEGORIAS].map(cat => (
              <TouchableOpacity
                key={cat}
                style={[styles.catChip, filtro === cat && styles.catChipActivo]}
                onPress={() => setFiltro(cat)}
              >
                <Text style={[styles.catTexto, filtro === cat && styles.catTextoActivo]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Text style={styles.listaLabel}>
          {gastosFiltrados.length} gasto(s)
        </Text>

        {gastosFiltrados.map(item => (
          <View key={item.id} style={styles.itemGasto}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemNombre}>{item.nombre}</Text>
              <Text style={styles.itemMeta}>{item.categoria} · {item.fecha}</Text>
              
              {/* ¡AQUÍ ESTÁ EL BOTÓN DE BORRAR! */}
              <TouchableOpacity onPress={() => eliminarGasto(item.id)}>
                <Text style={styles.botonBorrar}>Borrar</Text>
              </TouchableOpacity>
              
            </View>
            <Text style={styles.itemMonto}>${parseFloat(item.monto).toFixed(2)}</Text>
          </View>
        ))}

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#f0f4f8' },
  header:         { flexDirection: 'row', justifyContent: 'space-between',
                    alignItems: 'center', backgroundColor: '#3498db',
                    paddingHorizontal: 20, paddingTop: 50, paddingBottom: 15 },
  headerTitulo:   { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  logoutBtn:      { color: '#fff', fontSize: 14, opacity: 0.9 },
  totalBox:       { backgroundColor: '#2ecc71', padding: 20, alignItems: 'center' },
  totalLabel:     { color: '#fff', fontSize: 13, opacity: 0.85, marginBottom: 4 },
  totalMonto:     { color: '#fff', fontSize: 36, fontWeight: 'bold' },
  card:           { backgroundColor: '#fff', margin: 15, marginBottom: 0,
                    borderRadius: 12, padding: 15,
                    shadowColor: '#000', shadowOpacity: 0.07,
                    shadowRadius: 6, elevation: 3 },
  cardTitulo:     { fontWeight: 'bold', fontSize: 15, marginBottom: 12, color: '#333' },
  input:          { borderWidth: 1, borderColor: '#ddd', borderRadius: 8,
                    padding: 12, marginBottom: 10, backgroundColor: '#fafafa' },
  labelCat:       { fontSize: 13, color: '#666', marginBottom: 6 },
  categoriaRow:   { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  catChip:        { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
                    borderWidth: 1, borderColor: '#ccc', backgroundColor: '#f9f9f9' },
  catChipActivo:  { backgroundColor: '#3498db', borderColor: '#3498db' },
  catTexto:       { fontSize: 12, color: '#555' },
  catTextoActivo: { color: '#fff', fontWeight: 'bold' },
  botonAgregar:   { backgroundColor: '#3498db', padding: 14, borderRadius: 8,
                    alignItems: 'center', marginTop: 4 },
  botonTexto:     { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  listaLabel:     { marginHorizontal: 15, marginTop: 20, marginBottom: 8,
                    color: '#888', fontSize: 13 },
  itemGasto:      { backgroundColor: '#fff', marginHorizontal: 15, marginBottom: 8,
                    borderRadius: 10, padding: 14, flexDirection: 'row',
                    alignItems: 'center', elevation: 1 },
  itemNombre:     { fontWeight: 'bold', color: '#333', fontSize: 15 },
  itemMeta:       { color: '#888', fontSize: 12, marginTop: 2 },
  itemMonto:      { fontSize: 17, fontWeight: 'bold', color: '#2ecc71' },
  botonBorrar:    { color: '#e74c3c', fontSize: 12, marginTop: 5, fontWeight: 'bold' } // Estilo del botoncito rojo
});