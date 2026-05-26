import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Button,
  ScrollView
} from 'react-native';

// ==========================================
// 1. LÓGICA DE NEGOCIO Y MATEMÁTICA
// ==========================================
const calcularFinanciamiento = (costo, salario, transmision, formaPago) => {
  const costoNum = parseFloat(costo);

  if (isNaN(costoNum) || costoNum < 5000) {
    return { error: 'El costo mínimo del auto debe ser de $5,000.00.' };
  } 

  let salarioNum = 0;
  if (formaPago === 'Crédito') {
    salarioNum = parseFloat(salario);
    if (isNaN(salarioNum) || salarioNum <= 0) {
      return { error: 'Por favor ingrese su salario para evaluar la aprobación del crédito.' };
    }
  }

  const aumentoTransmision = transmision === 'Automatica' ? 1500 : 0;
  const precioBase = costoNum + aumentoTransmision;
  
  const itbms = precioBase * 0.07;

  if (formaPago === 'Contado') {
    const granTotal = precioBase + itbms;
    return {
      tipo: 'Contado',
      costo: precioBase.toFixed(2),
      impuesto: itbms.toFixed(2),
      total: granTotal.toFixed(2),
    };
  } else {
    const ci = precioBase + itbms; 
    const r = 0.08; 
    const n = 5; 
    
    const cf = ci * Math.pow((1 + r), n);
    
    const mesesTotales = n * 12; 
    const letraMensual = cf / mesesTotales;
    
    const capacidadPago = salarioNum * 0.20; 

    const aprobado = capacidadPago >= letraMensual;

    return {
      tipo: 'Crédito',
      letraMensual: letraMensual.toFixed(2),
      capacidadPago: capacidadPago.toFixed(2),
      aprobado: aprobado,
    };
  }
};

// ==========================================
// 2. COMPONENTE PRINCIPAL (INTERFAZ Y MAQUETACIÓN)
// ==========================================
export default function App() {
  const [costo, setCosto] = useState('');
  const [salario, setSalario] = useState('');
  const [transmision, setTransmision] = useState('Manual'); 
  const [formaPago, setFormaPago] = useState('Crédito');    
  const [infoCalculada, setInfoCalculada] = useState(null);
  const [errorValidacion, setErrorValidacion] = useState('');

  const calcular = () => {
    setErrorValidacion('');
    setInfoCalculada(null);
    const res = calcularFinanciamiento(costo, salario, transmision, formaPago);
    if (res.error) {
      setErrorValidacion(res.error);
      return;
    }
    setInfoCalculada(res);
  };

  return (
    // ScrollView evita que los elementos se corten en pantallas pequeñas al permitir scroll hacia abajo
    <ScrollView contentContainerStyle={styles.container}>
      
      {/* TEXTO: Título de la aplicación */}
      <Text style={styles.titulo}>Venta de Auto</Text>

      {/* COMPONENTE: Campo de Entrada para el Costo */}
      <Text style={styles.label}>Costo:</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={costo}
        onChangeText={setCosto}
        placeholder="Ej. 18500"
      />

      {/* RENDERIZADO CONDICIONAL DE INTERFAZ: Muestra u oculta bloques enteros de UI */}
      {formaPago === 'Crédito' && (
        <View>
          <Text style={styles.label}>Salario:</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={salario}
            onChangeText={setSalario}
            placeholder="Ej. 1200"
          />
        </View>
      )}

      {/* ----------------------------------------------------
          SECCIÓN VISUAL: RADIO BUTTONS TRANSMISIÓN (VERDES)
         ---------------------------------------------------- */}
      <Text style={styles.subtitulo}>Transmisión</Text>
      
      {/* Fila Horizontal para Opción Manual */}
      <View style={styles.row}>
        <TouchableOpacity
          style={styles.radioCircleBlue}
          onPress={() => setTransmision('Manual')}
        >
          {/* Si está seleccionado, dibuja el círculo interno relleno */}
          {transmision === 'Manual' && <View style={styles.selectedBlue} />}
        </TouchableOpacity>
        <Text style={styles.radioText}>Manual</Text>
      </View>

      {/* Fila Horizontal para Opción Automática */}
      <View style={styles.row}>
        <TouchableOpacity
          style={styles.radioCircleBlue}
          onPress={() => setTransmision('Automatica')}
        >
          {transmision === 'Automatica' && <View style={styles.selectedBlue} />}
        </TouchableOpacity>
        <Text style={styles.radioText}>Automático</Text>
      </View>

      {/* ----------------------------------------------------
          SECCIÓN VISUAL: RADIO BUTTONS PAGO (NARANJAS)
         ---------------------------------------------------- */}
      <Text style={styles.subtitulo}>Forma de pago</Text>
      
      {/* Fila Horizontal para Opción Crédito */}
      <View style={styles.row}>
        <TouchableOpacity
          style={styles.radioCircleBrown}
          onPress={() => setFormaPago('Crédito')}
        >
          {formaPago === 'Crédito' && <View style={styles.selectedBrown} />}
        </TouchableOpacity>
        <Text style={styles.radioText}>Crédito</Text>
      </View>

      {/* Fila Horizontal para Opción Contado */}
      <View style={styles.row}>
        <TouchableOpacity
          style={styles.radioCircleBrown}
          onPress={() => {
            setFormaPago('Contado');
            setSalario(''); 
          }}
          


        >
          

          {formaPago === 'Contado' && <View style={styles.selectedBrown} />}
        </TouchableOpacity>
        <Text style={styles.radioText}>Contado</Text>
      </View>

      {/* ----------------------------------------------------
          ZONA DINÁMICA DE SALIDAS (TARJETA DE RESULTADOS SALIDA CONTAINER) 
         ---------------------------------------------------- */}
         <View style={[
  styles.salidaContainer,
  infoCalculada && infoCalculada.tipo === 'Contado' && styles.fondoContado,
  infoCalculada && infoCalculada.tipo === 'Crédito' && infoCalculada.aprobado && styles.fondoAprobado,
  infoCalculada && infoCalculada.tipo === 'Crédito' && !infoCalculada.aprobado && styles.fondoRechazado
]}>
        
        {/* TEXTO DE ERROR: Estilo local in-line para controlar el color rojo directamente */}
        {errorValidacion !== '' && (
          <Text style={[styles.statusText, { color: '#c62828' }]}>
            {errorValidacion}
          </Text>
        )}

{/* PANTALLA DE RESULTADOS: MODO CONTADO */}
{infoCalculada && infoCalculada.tipo === 'Contado' && (
  <View>
    {/* Fila 1: Costo Base */}
    <View style={styles.filaResultado}>
      <Text style={styles.resultadoText}>Costo Base:</Text>
      <Text style={styles.monto}>${infoCalculada.costo}</Text>
    </View>

    {/* Fila 2: ITBMS */}
    <View style={styles.filaResultado}>
      <Text style={styles.resultadoText}>ITBMS (7%):</Text>
      <Text style={styles.monto}>${infoCalculada.impuesto}</Text>
    </View>

    {/* Fila 3: Monto Final */}
    <View style={styles.filaResultado}>
      <Text style={styles.resultadoText}>Monto Final a Pagar:</Text>
      <Text style={styles.monto}>${infoCalculada.total}</Text>
    </View>

    <Text style={[styles.statusText, { color: '#e7321b', marginTop: 15 }]}></Text>
  </View>
)}

        {/* PANTALLA DE RESULTADOS: MODO CRÉDITO */}
        {infoCalculada && infoCalculada.tipo === 'Crédito' && (
          <View>
            <Text style={styles.resultado}>Letra Mensual: <Text style={styles.monto}>${infoCalculada.letraMensual}</Text></Text>
            <Text style={styles.resultado}>30% del Salario: <Text style={styles.monto}>${infoCalculada.capacidadPago}</Text></Text>
            
            {/* ESTILO DINÁMICO CONDICIONAL: Cambia el color del texto final dependiendo del booleano aprobado */}
            <Text style={[
              styles.statusText, 
              { color: infoCalculada.aprobado ? '#6abd6e' : '#f1667b' }
            ]}>
              {infoCalculada.aprobado ? 'APROBADO' : 'NO APROBADO'}
            </Text>
          </View>
        )}
      </View>

      {/* COMPONENTE NATIVO: Botón de Acción Principal */}
      <Button
        title="Calcular"
        onPress={calcular}
        color="#4f81bd" // Controla el color de fondo en Android / Texto en iOS
         
      />
    </ScrollView>
  );
}

// ==========================================
// 4. HOJA DE ESTILOS DE LA PANTALLA (CSS)
// ==========================================
const styles = StyleSheet.create({
  // Contenedor principal de la pantalla
  container: {
    flexGrow: 1,              // Hace que el contenedor se estire para ocupar toda la pantalla visible
    justifyContent: 'center',  // Centra verticalmente todo el contenido
    padding: 30,               // Margen interno para que nada toque los bordes físicos del celular
    backgroundColor: '#fff'    // Color del fondo general (Blanco)
  },
  // Estilo del Título Principal
  titulo: {
    fontSize: 24,              // Tamaño de la fuente
    textAlign: 'center',       // Alineación horizontal centrada
    marginBottom: 25,          // Espacio vacío dejado debajo del título
    fontWeight: 'bold'         // Grosor de la letra (Negrita)
  },
  // Estilo para los textos guía (Costo, Salario)
  label: {
    fontSize: 18, 
    marginTop: 10,             // Espacio arriba del texto para que no se pegue con el elemento anterior
    fontWeight: '500'          // Grosor medio
  },
  // Estilo para las cajas de entrada de texto (Inputs)
  input: {
    borderBottomWidth: 1,      // Pinta únicamente una línea en la parte inferior del input
    borderBottomColor: '#f5f5f5',  // Color gris claro para la línea inferior
    marginBottom: 20,          // Espacio libre debajo del input para separarlo del siguiente elemento
    padding: 5,                // Espacio interno alrededor del texto escrito
    fontSize: 16
  },
  // Estilo para los títulos de agrupaciones (Transmisión, Forma de pago)
  subtitulo: {
    marginTop: 25, 
    marginBottom: 10, 
    fontSize: 18, 
    fontWeight: 'bold'
  },
  // Layout horizontal: Clave para alinear elementos uno al lado del otro
  row: {
    flexDirection: 'row',      // Cambia la dirección por defecto (de arriba a abajo) a izquierda a derecha
    alignItems: 'center',      // Centra verticalmente el radio button y su texto para que queden alineados
    marginTop: 12              // Separación entre cada opción de fila
  },

  // --- DISEÑO: RADIO BUTTONS VERDES (TRANSMISIÓN) ---
  radioCircleBlue: {
    height: 22,                // Alto del círculo exterior
    width: 22,                 // Ancho del círculo exterior
    borderRadius: 11,          // La mitad del ancho/alto para forzar una figura perfectamente redonda
    borderWidth: 2,            // Grosor del borde exterior
    borderColor: '#2e7d32',    // Color del borde exterior (Verde corporativo)
    alignItems: 'center',      // Centra horizontalmente el círculo interno relleno
    justifyContent: 'center',  // Centra verticalmente el círculo interno relleno
    marginRight: 12,           // Separación entre el círculo y el texto descriptor
  },
  selectedBlue: {
    width: 12,                 // Ancho del círculo de relleno interno
    height: 12,                // Alto del círculo de relleno interno
    borderRadius: 6,           // Mitad de ancho/alto para redondear el relleno por completo
    backgroundColor: '#2e7d32', // Color de relleno (Verde corporativo activo)
  },

  // --- DISEÑO: RADIO BUTTONS NARANJAS (PAGO) ---
  radioCircleBrown: {
    height: 22,
    width: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#ed7d31',    // Color del borde exterior (Naranja)
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  selectedBrown: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#c55a11', // Color de relleno (Chocolate / Naranja Oscuro)
  },
  radioText: {
    fontSize: 16,
  },

  // --- DISEÑO: CONTENEDOR INFERIOR DE RESULTADOS (cards) ---
  salidaContainer: {
    marginTop: 20,
  marginBottom: 20,
  minHeight: 110,
  // 🟢 AQUÍ ENTRAS TÚ CON LO NUEVO:
  padding: 20,                // Espacio interno parejo en los 4 lados
  backgroundColor: '#f9f9f9', // El fondo gris claro de la tarjeta
  borderRadius: 12,          // Altura mínima reservada para evitar saltos bruscos cuando aparece el texto
  },
   
  // Copia y pega esto justo debajo de 'salidaContainer':
  fondoContado: {
    backgroundColor: '#e3f2fd', // Azul claro sutil para pago al contado
    borderColor: '#90caf9',     // Borde azul a juego
    borderWidth: 1,
  },
  fondoAprobado: {
    backgroundColor: '#e8f5e9', // Verde menta muy suave para aprobado
    borderColor: '#a5d6a7',     // Borde verde a juego
    borderWidth: 1,
  },
  fondoRechazado: {
    backgroundColor: '#ffebee', // Rojo/rosado muy suave para denegado
    borderColor: '#ef9a9a',     // Borde rojo a juego
    borderWidth: 1,
  },


  salidaContainer: {
    marginTop: 20,
    marginBottom: 20,
    padding: 15,         // Espacio interno para que los textos no toquen el borde de la caja
    borderRadius: 10,    // Esquinas redondeadas para que parezca tarjeta
    minHeight: 110,
    backgroundColor: '#f9f9f9', // Color gris por defecto antes de calcular
  },


  // Estilo para las filas de texto de resultados individuales
  resultado: {
    fontSize: 16, 
    marginBottom: 8, 
    fontWeight: '500'
  },
  // Resaltador numérico para los montos financieros en dólares
  monto: {
    fontWeight: 'bold', 
    color: '#333'              // Color gris oscuro para los números
  },
  // Estilo para carteles de estados grandes (APROBADO, RECHAZADO, PAGO AL CONTADO)
  statusText: {
    fontSize: 22, 
    fontWeight: 'bold', 
    textAlign: 'center',       // Centra el mensaje gigante en el medio de la pantalla
    marginTop: 10,

    
  }

  
}
);

