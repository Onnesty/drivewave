import { StyleSheet } from "react-native";
import { Colors, Fonts } from "@theme/Theme";

export const Styles = StyleSheet.create({
  List: {
    alignSelf: "stretch",
    paddingHorizontal: 30,
  },
  ItemSeparator: {
    height: 2,
  },
  SearchContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 10,
  },
  SearchImage: {
    width: 24,
    height: 24,
    objectFit: "contain",
  },
  SearchInput: {
    color: Colors.text,
    fontFamily: Fonts.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: Colors.muted,
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 10,
    flex: 1,
  },
  FolderPathBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
    marginBottom: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: Colors.drawerBackground,
  },
  FolderPathIcon: {
    width: 16,
    height: 16,
    objectFit: "contain",
  },
  FolderPathScroll: {
    flex: 1,
  },
  FolderPathText: {
    color: Colors.drawerInactiveText,
    fontFamily: Fonts.text,
    fontSize: 12,
  },
  RandomPlayContainer : {

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,

    backgroundColor: Colors.drawerBackground,
    paddingVertical: 8,
    borderRadius: 8,

  },
  RandomPlayText : {
    color: Colors.text,
    fontFamily: Fonts.text,
    fontSize: 16,
  },
  RandomPlayImage : {
    width: 28,
    height: 28,
    objectFit: "contain",
  },
  EmptyText: {
    color: Colors.text,
    fontFamily: Fonts.text,
    fontSize: 20,
  },
  MusicFileContainer: {
    alignItems: "center",
    justifyContent: "space-between",
    display: "flex",
    flexDirection: "row",
    minHeight: 70,
  },
  MusicFile: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    flex: 1,
    gap: 10,
  },
  DeleteContainer: {
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  DeleteImage: {
    width: 24,
    height: 24,
    objectFit: "contain",
  },
  FolderImage: {
    width: 32,
    height: 32,
    objectFit: "contain",
  },
  FolderText: {
    flex: 1,
    color: Colors.text,
    fontFamily: Fonts.text,
    fontSize: 16,
    textAlign: "justify",
  },
});
