import { StyleSheet } from "react-native";
import { Colors, Fonts } from "@theme/Theme";

export const Styles = StyleSheet.create({
  MusicPlayerContainer: {
    alignSelf: "stretch",
    marginHorizontal: 20,
    marginBottom: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
    backgroundColor: Colors.drawerBackground,
    borderRadius: 12,
  },
  MusicPlayerHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  PlayerExitButton: {
    top: -12,
    left: -16,
    width: 44,
    height: 44,
    paddingBottom: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  PlayerExitIcon: {
    color: Colors.text,
    fontSize: 24,
  },
  MusicPlayerTitle: {
    flex: 1,
    marginLeft: -16,
    marginRight: 28,
    color: Colors.text,
    fontFamily: Fonts.title,
    fontSize: 16,
    textAlign: "center",
  },
  MusicPlayerText: {
    color: Colors.drawerInactiveText,
    fontFamily: Fonts.text,
    fontSize: 12,
  },
  MusicProgress: {
    gap: 4,
  },

  MusicProgressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.drawerActiveBackground,
    overflow: "hidden",
  },
  MusicProgressFill: {
    height: "100%",
    backgroundColor: Colors.accent,
  },
  MusicProgressTimes: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  PlayerControlImage: {
    width: 22,
    height: 22,
  },
  PlayerControlButton: {
    width: 48,
    height: 48,
    flexShrink: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  PlayerPrimaryControl: {
    backgroundColor: Colors.drawerActiveBackground,
  },

  ControlContainer: {
    alignItems: "center",
  },
  PlayerNextControl: {
    position: "absolute",
    top: 0,
    right: 0,
    maxWidth: "20%",
  },
  PlayerSeekControls: {
    width: "60%",
    maxWidth: 160,
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
});
