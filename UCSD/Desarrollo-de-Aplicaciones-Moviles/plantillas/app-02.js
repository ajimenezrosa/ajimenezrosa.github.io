// UCSD · Proyecto 02 · Plantilla de inicio
// Profesor José Alejandro Jiménez Rosa
import React, { useState, useRef } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, FlatList, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

function Action({label,onPress,secondary=false,disabled=false}) {
  return <Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress}
    style={({pressed}) => [s.button,secondary && s.secondary,disabled && s.disabled,pressed && {opacity:0.8}]}>
    <Text style={s.buttonText}>{label}</Text>
  </Pressable>;
}
function Field({label,value,onChangeText,numeric=false}) {
  return <View style={{gap:5}}><Text style={s.note}>{label}</Text>
    <TextInput accessibilityLabel={label} style={s.input} value={value} onChangeText={onChangeText}
      keyboardType={numeric?'decimal-pad':'default'} autoCapitalize={numeric?'none':'sentences'} />
  </View>;
}
function Value({children}) {return <Text style={s.value} accessibilityLiveRegion="polite">{children}</Text>;}
function ErrorText({message}) {return message ? <Text accessibilityRole="alert" style={s.error}>{message}</Text> : null;}
// Acepta un separador decimal (punto o coma); no miles ni texto parcial.
function decimal(text) {
  const clean = text.trim().replace(',', '.');
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(clean)) return null;
  const n = Number(clean);
  return Number.isFinite(n) ? n : null;
}
function money(n) {return n.toFixed(2);}

function Screen() {
  const [bill, setBill] = useState('');
  const [pct, setPct] = useState('10');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const calculate = () => {
    const amount = decimal(bill), rate = decimal(pct);
    if (amount === null || rate === null || amount < 0 || rate < 0 || rate > 100) {
      setError('Ingresa monto válido y porcentaje de 0 a 100.'); setResult(null); return;
    }
    const tip = amount * rate / 100;
    if (!Number.isFinite(amount + tip)) { setError('Monto demasiado grande.'); setResult(null); return; }
    setError(''); setResult({tip, total: amount + tip});
  };
  return <SafeAreaView style={s.safe}>
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS==='ios'?'padding':undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.wrap}>
      <Text style={s.title}>Calculadora de propinas</Text>
      <Field label="Monto RD$" value={bill} onChangeText={v => {setBill(v); setResult(null); setError('');}} numeric/>
      <Field label="Propina (%)" value={pct} onChangeText={v => {setPct(v); setResult(null); setError('');}} numeric/>
      <Action label="Calcular" onPress={calculate}/>
      <ErrorText message={error}/>
      {result !== null && <><Text style={s.note}>Propina: RD$ {money(result.tip)}</Text><Value>RD$ {money(result.total)}</Value></>}
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
export default function App() {return <SafeAreaProvider><Screen/></SafeAreaProvider>;}

const s = StyleSheet.create({
  safe:{flex:1,backgroundColor:'#0d2238'},
  root:{flex:1,backgroundColor:'#0d2238'},
  wrap:{padding:20,gap:14,flexGrow:1},
  listWrap:{padding:20,gap:12,flex:1},
  title:{fontSize:25,fontWeight:'800',color:'#e7f2ff'},
  note:{fontSize:16,color:'#d2e1ee'},
  value:{fontSize:27,fontWeight:'800',color:'#75e4ce',textAlign:'center',paddingVertical:12},
  button:{backgroundColor:'#06665e',paddingVertical:13,paddingHorizontal:14,minHeight:48,borderRadius:12,alignItems:'center',justifyContent:'center',flexShrink:1},
  secondary:{backgroundColor:'#334a62'},disabled:{opacity:0.45},
  buttonText:{color:'#fff',fontSize:16,fontWeight:'700',textAlign:'center'},
  error:{color:'#ffc0b5',fontSize:15},
  input:{borderWidth:1,borderColor:'#7389a1',borderRadius:10,padding:12,color:'#f2f8ff',backgroundColor:'#19354d',fontSize:17,minHeight:48},
  row:{flexDirection:'row',flexWrap:'wrap',gap:9,alignItems:'center'},
  card:{backgroundColor:'#19354d',padding:14,borderRadius:14,gap:10,marginBottom:8},
  track:{height:18,backgroundColor:'#334a62',borderRadius:10,overflow:'hidden'},
  fill:{height:'100%',backgroundColor:'#75e4ce'}
});
