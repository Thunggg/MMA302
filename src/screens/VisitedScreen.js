import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import * as Storage from "../storage/storage";
import { APP_CONFIG } from "../config/template";

export default function VisitedScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [totalMarked, setTotalMarked] = useState(0);
  const isFocused = useIsFocused();

  const statusKey = APP_CONFIG.statusFieldKey;
  const idKey = APP_CONFIG.idFieldKey;

  const loadMarked = useCallback(async () => {
    try {
      const data = await Storage.getItems();
      const marked = data.filter((it) => Boolean(it[statusKey]));
      setItems(marked);
    } catch (error) {
      console.error("VisitedScreen: Error loading marked items:", error);
    }
  }, [statusKey]);

  const countMarked = useCallback(async () => {
    try {
      const allData = await Storage.getItems();
      const count = allData.filter((it) => Boolean(it[statusKey])).length;
      setTotalMarked(count);
    } catch (error) {
      console.error("VisitedScreen: Error counting marked items:", error);
    }
  }, [statusKey]);

  useEffect(() => {
    if (isFocused) {
      loadMarked();
      countMarked();
    }
  }, [isFocused, loadMarked, countMarked]);

  const listFields = APP_CONFIG.fields.filter(f => f.list);

  const renderItem = ({ item }) => {
    const formattedValue = (f) => {
      const v = item[f.key];
      if (f.type === "boolean") return v ? "✅" : "❌";
      if (f.key === "rating" && (typeof v === "number" || typeof v === "string")) return `${v} ⭐`;
      return String(v ?? "");
    };

    return (
      <TouchableOpacity
        style={styles.item}
        onPress={() => navigation.navigate("Detail", { entity: item })}
      >
        <Ionicons name="checkmark-circle" size={28} color="#28a745" style={{ marginRight: 10 }} />
        <View style={{ flex: 1 }}>
          {listFields.length > 0 ? (
            <>
              <Text style={styles.primary}>{formattedValue(listFields[0])}</Text>
              {listFields.slice(1).map((f) => (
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
      {items.length === 0 ? (
        <Text style={styles.emptyText}>No marked {APP_CONFIG.entity.pluralLabel} yet!</Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(it) => String(it[idKey])}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 80 }}
        />
      )}
      <View style={styles.bottomBar}>
        <Text style={styles.counterText}>Total Marked: {totalMarked}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingTop: 24 },
  item: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    marginHorizontal: 10,
    marginTop: 10,
    backgroundColor: "#e6ffe6",
    borderColor: "#28a745",
    borderWidth: 1,
    borderRadius: 14,
    shadowColor: "#333",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  primary: { fontWeight: "bold", fontSize: 16, color: "#222" },
  secondary: { color: "#666", fontSize: 13 },
  rating: { color: "#ff6347", marginTop: 4, fontWeight: "bold" },
  statusMarked: { color: "#28a745", fontSize: 12, fontWeight: "bold", marginTop: 4 },
  emptyText: { textAlign: "center", marginTop: 40, color: "#666", fontSize: 16 },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#f8f8f8",
    padding: 15,
    alignItems: "center",
    justifyContent: "center",
    borderTopWidth: 1,
    borderColor: "#eee",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  counterText: { fontSize: 16, fontWeight: "bold", color: "#333" },
});


