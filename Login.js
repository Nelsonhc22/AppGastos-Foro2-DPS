import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator
} from 'react-native';
import { auth } from './firebaseConfig';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithCredential
} from 'firebase/auth';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';

WebBrowser.maybeCompleteAuthSession();

// Client IDs de tu proyecto Firebase
const WEB_CLIENT_ID = '1063455716118-uo6lst0udam7jo4l4pq0ll1pf57tlo8n.apps.googleusercontent.com';

export default function Login({ navigation }) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);

  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId:     WEB_CLIENT_ID,
    androidClientId: WEB_CLIENT_ID, // En Expo Go usa el web client también
    iosClientId:     WEB_CLIENT_ID,
  });

  React.useEffect(() => {
    if (response?.type === 'success') {
      setCargando(true);
      const { id_token } = response.params;
      const credential = GoogleAuthProvider.credential(id_token);
      signInWithCredential(auth, credential)
        .then(() => navigation.replace('Home'))
        .catch(err => {
          Alert.alert('Error con Google', err.message);
          setCargando(false);
        });
    }
  }, [response]);

  const entrar = () => {
    if (!email.trim() || !password) return Alert.alert('Error', 'Llena todos los campos');
    setCargando(true);
    signInWithEmailAndPassword(auth, email.trim(), password)
      .then(() => navigation.replace('Home'))
      .catch(() => {
        Alert.alert('Error', 'Correo o contraseña incorrectos');
        setCargando(false);
      });
  };

  const registrar = () => {
    if (!email.trim() || !password) return Alert.alert('Error', 'Llena todos los campos');
    if (password.length < 6) return Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
    setCargando(true);
    createUserWithEmailAndPassword(auth, email.trim(), password)
      .then(() => Alert.alert('¡Cuenta creada!', 'Ya puedes iniciar sesión'))
      .catch(err => Alert.alert('Error', err.message))
      .finally(() => setCargando(false));
  };

  return (
    <View style={styles.padre}>
      <Text style={styles.titulo}>💰 Mis Gastos</Text>
      <Text style={styles.subtitulo}>Controla tus finanzas personales</Text>

      <View style={styles.card}>
        <TextInput
          placeholder="Correo electrónico"
          style={styles.input}
          onChangeText={setEmail}
          value={email}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          placeholder="Contraseña"
          style={styles.input}
          secureTextEntry
          onChangeText={setPassword}
          value={password}
        />

        {cargando ? (
          <ActivityIndicator size="large" color="#3498db" style={{ marginTop: 20 }} />
        ) : (
          <>
            <TouchableOpacity style={styles.botonPrimario} onPress={entrar}>
              <Text style={styles.botonTexto}>Iniciar Sesión</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.botonSecundario} onPress={registrar}>
              <Text style={styles.botonTextoSecundario}>Crear Cuenta</Text>
            </TouchableOpacity>

            <View style={styles.separador}>
              <View style={styles.linea} />
              <Text style={styles.separadorTexto}>o</Text>
              <View style={styles.linea} />
            </View>

            <TouchableOpacity
              style={styles.botonGoogle}
              onPress={() => promptAsync()}
              disabled={!request}
            >
              <Text style={styles.botonGoogleTexto}>🔵 Continuar con Google</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  padre: {
    flex: 1,
    justifyContent: 'center',
    padding: 25,
    backgroundColor: '#f0f4f8',
  },
  titulo: {
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 6,
    color: '#2c3e50',
  },
  subtitulo: {
    fontSize: 14,
    textAlign: 'center',
    color: '#7f8c8d',
    marginBottom: 30,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  input: {
    backgroundColor: '#f8f9fa',
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    fontSize: 15,
  },
  botonPrimario: {
    backgroundColor: '#3498db',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 6,
  },
  botonTexto: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  botonSecundario: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#3498db',
  },
  botonTextoSecundario: {
    color: '#3498db',
    fontWeight: 'bold',
    fontSize: 15,
  },
  separador: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 18,
  },
  linea: {
    flex: 1,
    height: 1,
    backgroundColor: '#e0e0e0',
  },
  separadorTexto: {
    marginHorizontal: 10,
    color: '#aaa',
    fontSize: 13,
  },
  botonGoogle: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    elevation: 2,
  },
  botonGoogleTexto: {
    fontSize: 15,
    color: '#333',
    fontWeight: '600',
  },
});