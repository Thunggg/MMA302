import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import * as Storage from "../storage/storage";
import { APP_CONFIG } from "../config/template";

export default function HomeScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const isFocused = useIsFocused();

  const loadItems = useCallback(async () => {
    try {
      const data = await Storage.getItems();
      setItems(data);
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

  const primaryField = APP_CONFIG.fields.find(f => f.list && f.type !== "boolean");
  const secondaryField = APP_CONFIG.fields.filter(f => f.key !== primaryField?.key && f.list && f.type !== "boolean")[0];
  const ratingField = APP_CONFIG.fields.find(f => f.key === "rating") || APP_CONFIG.fields.find(f => f.type === "number" && f.list);

  const renderItem = ({ item }) => {
    const isMarked = Boolean(item[statusKey]);
    const primaryText = primaryField ? String(item[primaryField.key] ?? "") : "";
    const secondaryText = secondaryField ? String(item[secondaryField.key] ?? "") : "";
    const ratingText = ratingField ? `Rating: ${item[ratingField.key]} ⭐` : "";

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
          <Text style={styles.primary}>{primaryText}</Text>
          {secondaryField ? <Text style={styles.secondary}>{secondaryText}</Text> : null}
          {ratingField ? <Text style={styles.rating}>{ratingText}</Text> : null}
          <Text style={isMarked ? styles.statusMarked : styles.statusUnmarked}>
            {isMarked ? "Marked ✅" : "Not Marked ❌"}
          </Text>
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


