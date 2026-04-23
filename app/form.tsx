import { useState } from "react";
import { View, Text, StyleSheet, Platform } from "react-native";

// @expo/ui SwiftUI TextField — this is the component that triggers the crash
// on iOS when navigating back while it has focus.
let TextField: any = null;
if (Platform.OS === "ios") {
  try {
    TextField = require("@expo/ui/swift-ui").TextField;
  } catch {}
}

export default function FormScreen() {
  const [value, setValue] = useState("");

  return (
    <View style={styles.container}>
      <Text style={styles.label}>SwiftUI TextField:</Text>

      {Platform.OS === "ios" && TextField ? (
        <TextField
          value={value}
          onChangeText={setValue}
          placeholder="Type here, then quickly go back..."
          style={styles.textField}
        />
      ) : (
        <Text style={styles.fallback}>
          This repro only applies to iOS (SwiftUI views).
        </Text>
      )}

      <Text style={styles.hint}>
        Type something, then immediately tap the back button. The SwiftUI
        TextField may fire onChangeText after the React Native view is
        deallocated, causing a SIGSEGV in SwiftUIVirtualViewObjC's
        dispatchEvent:payload: because _eventEmitter is null.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    gap: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 16,
  },
  textField: {
    height: 44,
  },
  fallback: {
    fontSize: 14,
    color: "#999",
    fontStyle: "italic",
  },
  hint: {
    fontSize: 13,
    color: "#666",
    lineHeight: 20,
    marginTop: 8,
  },
});
