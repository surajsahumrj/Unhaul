import { Tabs } from "expo-router";
import Feather from "@expo/vector-icons/Feather";
import { View, useWindowDimensions } from "react-native";
import { ink, lime } from "../../ui";
import { colors, fonts } from "../../theme";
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
        // Bottom tabs add the system navigation inset (gesture or 3-button).
        tabBarStyle: {
          backgroundColor: ink,
          borderTopWidth: 0,
          minHeight: 60,
        },
        tabBarItemStyle: { minHeight: 52, paddingTop: 4 },
        tabBarAllowFontScaling: true,
        // Hide labels only when five labels would not fit at this text size.
        tabBarShowLabel: width / 5 > 46 * fontScale,
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 11 },
        tabBarActiveTintColor: lime,
        tabBarInactiveTintColor: colors.mutedOnDark,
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
                        paddingHorizontal: 14,
                        paddingVertical: 4,
                        borderRadius: 999,
                      }
                    : {
                        // Non-colour active cue for the selected tab.
                        borderBottomWidth: 2,
                        borderColor: focused ? lime : "transparent",
                        paddingBottom: 2,
                      }
                }
              >
                <Feather
                  name={icon}
                  size={21}
                  color={name === "pause" ? ink : focused ? lime : colors.mutedOnDark}
                />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
