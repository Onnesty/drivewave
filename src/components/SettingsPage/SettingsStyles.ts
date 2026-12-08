import { StyleSheet } from "react-native";
import { Colors, Fonts, ToastStyles } from "@theme/Theme";

export const Styles = StyleSheet.create({
  Screen: {
    flex: 1,
    padding: 20,
    backgroundColor: Colors.background,
  },
  SettingsButton: {
    minHeight: 48,
    
    display: "flex",
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: Colors.drawerActiveBackground,
  },
  SettingsIcon: {
    
    width: 24,
    height: 24,

    objectFit: "contain",
  },
  QueueButton: {
    marginTop: 12,
  },
  QueueButtonLabel: {
    flex: 1,
  },
  QueueChevron: {
    width: 16,
    height: 16,
    tintColor: Colors.drawerInactiveText,
  },
  QueueChevronExpanded: {
    transform: [{ rotate: "180deg" }],
  },
  QueueList: {
    flex: 1,
    marginTop: 12,
  },
  QueueFolder: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderLeftWidth: 3,
    borderLeftColor: Colors.accent,
    borderRadius: 8,
    backgroundColor: Colors.drawerActiveBackground,
  },
  QueueFolderIcon: {
    width: 24,
    height: 24,
    tintColor: Colors.accent,
    objectFit: "contain",
  },
  QueueFolderName: {
    flex: 1,
    color: Colors.text,
    fontFamily: Fonts.title,
    fontSize: 18,
  },
  QueueTrack: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  QueueTrackName: {
    flex: 1,
    color: Colors.drawerInactiveText,
    fontFamily: Fonts.text,
    fontSize: 14,
  },
  QueuePoints: {
    color: Colors.accent,
    fontFamily: Fonts.text,
    fontSize: 13,
    fontVariant: ["tabular-nums"],
  },
  QueueMessage: {
    paddingHorizontal: 12,
    paddingVertical: 14,
    color: Colors.drawerInactiveText,
    fontFamily: Fonts.text,
    fontSize: 14,
  },
  Pressed: {
    opacity: 0.7,
  },
  ButtonText: {
    color: Colors.text,
    fontFamily: Fonts.text,
    fontSize: 16,
  },
  ToastContainer: {
    position: "absolute",
    left: 20,
    right: 20,
    alignItems: "center",
  },
  ToastCard: ToastStyles.Card,
  ToastText: ToastStyles.Text,
});
