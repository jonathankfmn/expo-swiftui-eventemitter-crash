import { View, Text, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>EventEmitter Null Guard Repro</Text>
      <Text style={styles.description}>
        This reproduces a SIGSEGV crash in SwiftUIVirtualViewObjC.mm when a
        SwiftUI TextField dispatches an event after the React Native view
        hierarchy has been torn down.
      </Text>
      <Text style={styles.steps}>
        Steps:{"\n"}
        1. Tap "Open Form"{"\n"}
        2. Tap into the TextField and start typing{"\n"}
        3. While typing, quickly tap the back button{"\n"}
        4. Repeat several times — the crash is intermittent{"\n"}
        {"\n"}
        The crash occurs because SwiftUIVirtualViewObjC's dispatchEvent:payload:
        dereferences _eventEmitter without a null check. When the view is torn
        down mid-event, _eventEmitter is null → SIGSEGV.
      </Text>
      <Pressable style={styles.button} onPress={() => router.push("/form")}>
        <Text style={styles.buttonText}>Open Form</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
    gap: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
  },
  description: {
    fontSize: 15,
    color: "#555",
  },
  steps: {
    fontSize: 14,
    color: "#333",
    lineHeight: 22,
  },
  button: {
    backgroundColor: "#007AFF",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "600",
  },
});
