import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import * as Storage from "../storage/storage";
import { APP_CONFIG } from "../config/template";
import { Alert } from "react-native";

export default function HomeScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const isFocused = useIsFocused();

  const loadItems = useCallback(async () => {
    try {
      const data = await Storage.getItems();

      // Sắp xếp theo ngày giảm dần (mới nhất lên đầu)
    const sorted = data.sort((a, b) => new Date(a.date) - new Date(b.date));

      setItems(sorted);
    } catch (error) {
      console.error("HomeScreen: Error loading items:", error);
    }
  }, []);

  
  useEffect(() => {
    if (isFocused) {
      loadItems();
    }
  }, [isFocused, loadItems]);

  const statusKey = APP_CONFIG.statusFieldKey;
  const idKey = APP_CONFIG.idFieldKey;

  const listFields = APP_CONFIG.fields.filter(f => f.list) // Chỉ lấy 1000 fields đầu tiên
  const listItemActive = items.filter(it => !Boolean(it[statusKey]));

  const renderItem = ({ item }) => {
    const isMarked = Boolean(item[statusKey]);

    const formattedValue = (f) => {
      const v = item[f.key];
      if (f.type === "boolean") return v ? "✅" : "❌";
      if (f.key === "rating" && (typeof v === "number" || typeof v === "string")) return `${v} ⭐`;
      return String(v ?? "");
    };

    const handleDelete = (itemId) => {
  Alert.alert(
    "Confirm Delete",
    "Are you sure you want to delete this item?",
    [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const updatedItems = items.filter((it) => it[idKey] !== itemId);
          setItems(updatedItems);
          await Storage.saveItems(updatedItems);
        },
      },
    ]
  );
};


    return (
      <TouchableOpacity
        style={[styles.item, isMarked ? styles.itemMarked : styles.itemUnmarked]}
        onPress={() => navigation.navigate("Detail", { entity: item })}
      >
        <Ionicons
          name={isMarked ? "checkmark-circle" : "ellipse-outline"}
          size={28}
          color={isMarked ? "#28a745" : "#ff6347"}
          style={{ marginRight: 10 }}
        />
        <View style={{ flex: 1 }}>
          {listFields.length > 0 ? (
            <>
              {/* <Text style={styles.primary}>{formattedValue(listFields[0])}</Text> */}
              {listFields.map((f) => (
                <Text key={f.key} style={styles.secondary}>
                  {f.label}: {formattedValue(f)}
                </Text>
              ))}
            </>
          ) : null}
        </View>
        <Ionicons name="chevron-forward" size={20} color="#999" />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Image
        source={require("../../assets/images/banner.png")}
        style={styles.banner}
      />

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate("Add")}
      >
        <Ionicons name="add" size={20} color="#fff" />
        <Text style={styles.addButtonText}>Add {APP_CONFIG.entity.singularLabel}</Text>
      </TouchableOpacity>

      {items.length === 0 ? (
        <Text style={styles.emptyText}>No {APP_CONFIG.entity.pluralLabel} yet. Tap Add.</Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(it) => String(it[idKey])}
          renderItem={renderItem}
          ListHeaderComponent={
            <Text style={{ textAlign: "center", marginTop: 10, color: "#666", fontSize: 16 }}>
              Total {APP_CONFIG.entity.pluralLabel}: {listItemActive.length ?? 0}
            </Text>
          }
          contentContainerStyle={{ paddingBottom: 80 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  item: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    marginHorizontal: 10,
    marginTop: 10,
    backgroundColor: "#f7f7f7",
    borderRadius: 14,
    shadowColor: "#333",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  itemMarked: { backgroundColor: "#e6ffe6", borderColor: "#28a745", borderWidth: 1 },
  itemUnmarked: { backgroundColor: "#fff0e6", borderColor: "#ff6347", borderWidth: 1 },
  primary: { fontWeight: "bold", fontSize: 16, color: "#222" },
  secondary: { color: "#666", fontSize: 13 },
  rating: { color: "#ff6347", marginTop: 4, fontWeight: "bold" },
  statusMarked: { color: "#28a745", fontSize: 12, fontWeight: "bold", marginTop: 4 },
  statusUnmarked: { color: "#ff6347", fontSize: 12, fontWeight: "bold", marginTop: 4 },
  addButton: {
    flexDirection: "row",
    backgroundColor: "#28a745",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    marginHorizontal: 16,
    marginBottom: 10,
    marginTop: 10,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  banner: {
    width: "100%",
    height: 190, // Tăng chiều cao lên một chút để có thêm không gian nếu hình ảnh gốc cao
    resizeMode: "cover",

    marginBottom: 10,
  },
  addButtonText: { color: "#fff", marginLeft: 8, fontSize: 16, fontWeight: "bold" },
  emptyText: { textAlign: "center", marginTop: 40, color: "#666", fontSize: 16 },
});


