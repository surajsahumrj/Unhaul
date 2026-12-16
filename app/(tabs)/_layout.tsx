import { Tabs } from "expo-router";
import Feather from "@expo/vector-icons/Feather";
import { View, useWindowDimensions } from "react-native";
import { ink, paper, lime } from "../../ui";
const routes = [
  ["index", "Home", "home"],
  ["spend", "Spend", "credit-card"],
  ["pause", "Pause", "pause"],
  ["impact", "Impact", "refresh-cw"],
  ["profile", "Profile", "user"],
] as const;
export default function Navigation() {
  const { fontScale, width } = useWindowDimensions();
  return (
    <Tabs
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: ink, borderTopWidth: 0 },
        tabBarAllowFontScaling: true,
        tabBarShowLabel: width / 5 > 43 * fontScale,
        tabBarLabelStyle: { fontFamily: "Bold", fontSize: 11 },
        tabBarActiveTintColor: lime,
        tabBarInactiveTintColor: paper,
        tabBarLabelPosition: "below-icon",
      }}
    >
      {routes.map(([name, title, icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarAccessibilityLabel: title,
            tabBarIcon: ({ focused }) => (
              <View
                style={
                  name === "pause"
                    ? {
                        backgroundColor: lime,
                        paddingHorizontal: 12,
                        paddingVertical: 3,
                        borderRadius: 5,
                      }
                    : undefined
                }
              >
                <Feather
                  name={icon}
                  size={21}
                  color={name === "pause" ? ink : focused ? lime : paper}
                />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
