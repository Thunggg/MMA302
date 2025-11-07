import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import TabNavigator from "./src/navigation/TabNavigator";
import AddItemScreen from "./src/screens/AddItemScreen";
import DetailScreen from "./src/screens/DetailScreen";
import { APP_CONFIG } from "./src/config/template";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen
            name="Main"
            component={TabNavigator}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Add"
            component={AddItemScreen}
            options={{ title: `Add ${APP_CONFIG.entity.singularLabel}`, headerShown: false }}
          />
          <Stack.Screen
            name="Detail"
            component={DetailScreen}
            options={{ title: `${APP_CONFIG.entity.singularLabel} Details`, headerShown: false }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}


