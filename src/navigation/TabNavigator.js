import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import HomeScreen from "../screens/HomeScreen";
import VisitedScreen from "../screens/VisitedScreen";
import { APP_CONFIG } from "../config/template";

const Tab = createBottomTabNavigator();

export default function TabNavigator() {
  const homeTitle = APP_CONFIG.entity.pluralLabel;
  const visitedTitle = `Marked ${APP_CONFIG.entity.pluralLabel}`;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName = route.name === "Home" ? "home" : "checkmark-done";
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#ff6347",
        tabBarInactiveTintColor: "#aaa",
        tabBarStyle: { paddingBottom: 4, height: 60 },
        headerShown: false,
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: homeTitle }}
      />
      <Tab.Screen
        name="Visited"
        component={VisitedScreen}
        options={{ title: visitedTitle }}
      />
    </Tab.Navigator>
  );
}


