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
          backgroundColor: colors.white,
          borderTopWidth: 0,
          minHeight: 60,
        },
        tabBarItemStyle: { minHeight: 52, paddingTop: 4 },
        tabBarAllowFontScaling: true,
        // Hide labels only when five labels would not fit at this text size.
        tabBarShowLabel: width / 5 > 46 * fontScale,
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 12 },
        tabBarActiveTintColor: ink,
        tabBarInactiveTintColor: colors.muted,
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
              <View style={{ width: 30, height: 30, alignItems: "center", justifyContent: "center" }}>
                {name === "pause" ? (
                  <View accessible={false} style={{
                    width: 30, height: 30, borderRadius: 15, backgroundColor: lime,
                    flexDirection: "row", alignItems: "center", justifyContent: "center",
                    gap: 4, borderColor: ink, borderWidth: focused ? 1 : 0,
                  }}>
                    {[0, 1].map(bar => (
                      <View key={bar} style={{ width: 4, height: 14, borderRadius: 1, backgroundColor: ink }} />
                    ))}
                  </View>
                ) : (
                  <View style={{ borderBottomWidth: 2, borderColor: focused ? ink : "transparent" }}>
                    <Feather name={icon} size={21} color={focused ? ink : colors.muted} />
                  </View>
                )}
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
