import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import "./global.css";

export default function App() {
  return (
    <View className="flex-1 items-center justify-center bg-blue-500">
      <Text className="text-white text-2xl font-bold">Hello Parochia Mobile!</Text>
      <Text className="text-white mt-4">Powered by NativeWind v4 & Turborepo</Text>
      <StatusBar style="auto" />
    </View>
  );
}
