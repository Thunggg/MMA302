import React, { useMemo, useState } from "react";
import { View, Text, TextInput, Alert, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Storage from "../storage/storage";
import { APP_CONFIG } from "../config/template";
import { validateFields } from "../utils/validation";

export default function DetailScreen({ route, navigation }) {
  const { entity } = route.params;
  const idKey = APP_CONFIG.idFieldKey;
  const statusKey = APP_CONFIG.statusFieldKey;

  const inputFields = useMemo(
    () => APP_CONFIG.fields.filter(f => f.type !== "boolean" && f.editable !== false),
    []
  );

  const [form, setForm] = useState(
    inputFields.reduce((acc, f) => ({ ...acc, [f.key]: entity[f.key] }), {})
  );
  const [marked, setMarked] = useState(Boolean(entity[statusKey]));

  const onChangeField = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const schema = useMemo(() => {
    return Object.fromEntries(
      inputFields.map((f) => [
        f.key,
        {
          required: !!f.required,
          type: f.type,
          min: typeof f.min === "number" ? f.min : undefined,
          max: typeof f.max === "number" ? f.max : undefined,
          minLength: typeof f.minLength === "number" ? f.minLength : undefined,
          maxLength: typeof f.maxLength === "number" ? f.maxLength : undefined,
          pattern: f.pattern,
          trim: !!f.trim,
          minDate: f.minDate,
          maxDate: f.maxDate,
        },
      ])
    );
  }, [inputFields]);

  const buildErrorMessages = (errors) => {
    const fieldMap = Object.fromEntries(inputFields.map((f) => [f.key, f]));
    return Object.entries(errors).map(([key, code]) => {
      const label = fieldMap[key]?.label || key;
      if (code === "required") return `${label} là bắt buộc.`;
      if (code === "type:number") return `${label} phải là số.`;
      if (code === "pattern") return `${label} không đúng định dạng.`;
      if (code === "date") return `${label} không hợp lệ (YYYY-MM-DD).`;
      if (typeof code === "string" && code.startsWith("min:")) {
        const n = code.split(":")[1];
        return `${label} không nhỏ hơn ${n}.`;
      }
      if (typeof code === "string" && code.startsWith("max:")) {
        const n = code.split(":")[1];
        return `${label} không lớn hơn ${n}.`;
      }
      if (typeof code === "string" && code.startsWith("minLength:")) {
        const n = code.split(":")[1];
        return `${label} tối thiểu ${n} ký tự.`;
      }
      if (typeof code === "string" && code.startsWith("maxLength:")) {
        const n = code.split(":")[1];
        return `${label} tối đa ${n} ký tự.`;
      }
      if (typeof code === "string" && code.startsWith("minDate:")) {
        const d = code.split(":")[1];
        return `${label} không được trước ${d}.`;
      }
      if (typeof code === "string" && code.startsWith("maxDate:")) {
        const d = code.split(":")[1];
        return `${label} không được sau ${d}.`;
      }
      return `${label}: ${String(code)}`;
    });
  };

  const validate = () => {
    const result = validateFields(form, schema);
    if (!result.isValid) {
      const messages = buildErrorMessages(result.errors);
      Alert.alert("Lỗi", messages.join("\n"));
      return false;
    }
    return true;
  };

  const handleUpdateInfo = async () => {
    if (!validate()) return;
    const updated = {
      ...entity,
      ...Object.fromEntries(
        inputFields.map(f => [
          f.key,
          f.type === "number" ? Number(String(form[f.key]).trim()) : String(form[f.key]).trim()
        ])
      ),
      [statusKey]: marked,
    };
    try {
      const items = await Storage.getItems();
      const newList = items.map((it) => (String(it[idKey]) === String(entity[idKey]) ? updated : it));
      await Storage.saveItems(newList);
      Alert.alert("Thành công", "Đã cập nhật thông tin!");
    } catch (error) {
      console.error("DetailScreen: Error updating entity:", error);
      Alert.alert("Lỗi", "Không thể cập nhật. Thử lại.");
    }
  };

  const handleToggleMarked = async () => {
    const newStatus = !marked;
    const updated = { ...entity, [statusKey]: newStatus };
    try {
      const items = await Storage.getItems();
      const newList = items.map((it) => (String(it[idKey]) === String(entity[idKey]) ? updated : it));
      await Storage.saveItems(newList);
      setMarked(newStatus);
      Alert.alert("Thành công", newStatus ? "Đã đánh dấu!" : "Đã bỏ đánh dấu!");
      navigation.goBack();
    } catch (error) {
      console.error("DetailScreen: Error toggling mark:", error);
      Alert.alert("Lỗi", "Không cập nhật trạng thái.");
    }
  };

  const handleDelete = async () => {
    Alert.alert("Xác nhận", `Xóa ${APP_CONFIG.entity.singularLabel} này?`, [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          try {
            const items = await Storage.getItems();
            const newList = items.filter((it) => String(it[idKey]) !== String(entity[idKey]));
            await Storage.saveItems(newList);
            Alert.alert("Đã xóa", "Xóa thành công.");
            navigation.goBack();
          } catch (error) {
            console.error("DetailScreen: Error deleting entity:", error);
            Alert.alert("Lỗi", "Không thể xóa.");
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={22} color="#fff" />
        <Text style={{ color: "#fff", marginLeft: 6, fontSize: 16 }}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.label}>ID (readonly)</Text>
      <TextInput
        value={String(entity[idKey])}
        editable={false}
        selectTextOnFocus={false}
        style={[styles.input, { color: "#aaa", backgroundColor: "#f3f3f3" }]}
      />

      {inputFields.map((f) => (
        <View key={f.key} style={{ marginBottom: 12 }}>
          <Text style={styles.label}>{f.label}{f.required ? " *" : ""}</Text>
          <TextInput
            value={String(form[f.key] ?? "")}
            onChangeText={(t) => onChangeField(f.key, t)}
            keyboardType={f.type === "number" ? "numeric" : "default"}
            style={styles.input}
            maxLength={f.type === "number" ? 3 : undefined}
          />
        </View>
      ))}

      <Text style={styles.label}>Status:</Text>
      <Text style={styles.statusText}>
        {marked ? "✅ Marked" : "❌ Not Marked"}
      </Text>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.actionBtn} onPress={handleUpdateInfo}>
          <Ionicons name="create-outline" size={20} color="#fff" />
          <Text style={styles.buttonText}>Update Info</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={handleToggleMarked}>
          <Ionicons
            name={marked ? "remove-circle-outline" : "checkmark-circle-outline"}
            size={20}
            color="#fff"
          />
          <Text style={styles.buttonText}>
            {marked ? "Unmark" : "Mark"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={20} color="#fff" />
          <Text style={styles.buttonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, flex: 1, backgroundColor: "#fff" },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: "#fff",
  },
  label: { fontWeight: "bold", marginBottom: 2, color: "#222" },
  statusText: {
    fontSize: 16,
    marginBottom: 12,
    color: "#444",
    fontWeight: "bold",
  },
  backBtn: {
    flexDirection: "row",
    backgroundColor: "#777",
    borderRadius: 10,
    alignItems: "center",
    padding: 10,
    paddingHorizontal: 16,
    marginBottom: 22,
    alignSelf: "flex-start",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    marginBottom: 10,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#ff6347",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    marginHorizontal: 4,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  deleteBtn: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#e53935",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    marginHorizontal: 4,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  buttonText: {
    color: "#fff",
    marginLeft: 6,
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
  },
});


