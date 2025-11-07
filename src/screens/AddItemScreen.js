import React, { useMemo, useState } from "react";
import { View, TextInput, Alert, StyleSheet, TouchableOpacity, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Storage from "../storage/storage";
import { APP_CONFIG } from "../config/template";
import { validateFields } from "../utils/validation";

const generateUniqueId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
};

export default function AddItemScreen({ navigation }) {
  const inputFields = useMemo(
    () => APP_CONFIG.fields.filter(f => f.type !== "boolean" && f.editable !== false),
    []
  );
  const [form, setForm] = useState(
    inputFields.reduce((acc, f) => ({ ...acc, [f.key]: "" }), {})
  );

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

  const handleSave = async () => {
    if (!validate()) return;
    const idKey = APP_CONFIG.idFieldKey;
    const statusKey = APP_CONFIG.statusFieldKey;
    const newEntity = {
      [idKey]: generateUniqueId(),
      ...Object.fromEntries(
        inputFields.map(f => [
          f.key,
          f.type === "number" ? Number(String(form[f.key]).trim()) : String(form[f.key]).trim()
        ])
      ),
      [statusKey]: APP_CONFIG.fields.find(f => f.key === statusKey)?.default ?? false,
    };
    try {
      const items = await Storage.getItems();
      const newList = [...items, newEntity];
      await Storage.saveItems(newList);
      Alert.alert("Thành công", `${APP_CONFIG.entity.singularLabel} đã được thêm!`);
      navigation.goBack();
    } catch (error) {
      console.error("AddItemScreen: Error saving entity:", error);
      Alert.alert("Lỗi", "Không thể lưu. Thử lại.");
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={22} color="#fff" />
        <Text style={{ color: "#fff", marginLeft: 6, fontSize: 16 }}>Back</Text>
      </TouchableOpacity>

      {inputFields.map((f) => (
        <View key={f.key} style={{ marginBottom: 12 }}>
          <Text style={styles.label}>{f.label}{f.required ? " *" : ""}</Text>
          <TextInput
            placeholder={f.placeholder || f.label}
            value={String(form[f.key] ?? "")}
            onChangeText={(t) => {
              if (f.type === "number") {
                const sanitized = t.replace(/[^0-9]/g, "");
                onChangeField(f.key, sanitized);
              } else {
                onChangeField(f.key, t);
              }
            }}
            keyboardType={f.type === "number" ? "numeric" : "default"}
            style={styles.input}
          />
        </View>
      ))}

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Ionicons name="save" size={20} color="#fff" />
        <Text style={{ color: "#fff", marginLeft: 6, fontSize: 16 }}>Save</Text>
      </TouchableOpacity>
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
    fontSize: 16,
    backgroundColor: "#fff",
  },
  label: { fontWeight: "bold", marginBottom: 6, color: "#222" },
  saveBtn: {
    flexDirection: "row",
    backgroundColor: "#ff6347",
    borderRadius: 10,
    alignItems: "center",
    padding: 14,
    justifyContent: "center",
    marginTop: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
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
});


