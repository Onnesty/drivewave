
import { StyleSheet } from "react-native";
import { Colors, Fonts } from "@theme/Theme";

export const styles = StyleSheet.create({
  screen: { 
    flex: 1, 
    backgroundColor: 
    Colors.background 
  },

  MainContainer : {

      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      
      
  },


  DeleteModalOverlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: Colors.drawerOverlay,
  },
  DeleteModalCard: {
    width: "100%",
    maxWidth: 380,
    gap: 12,
    padding: 24,
    borderRadius: 20,
    backgroundColor: Colors.drawerBackground,
  },
  DeleteModalTitle: {
    color: Colors.text,
    fontFamily: Fonts.title,
    fontSize: 22,
  },
  DeleteModalMessage: {
    color: Colors.drawerInactiveText,
    fontSize: 16,
  },
  DeleteModalActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    gap: 8,
  },
  DeleteModalButton: {
    justifyContent: "center",
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: Colors.drawerActiveBackground,
  },
  DeleteModalButtonText: {
    color: Colors.text,
    fontFamily: Fonts.text,
    fontSize: 14,
  },
  DeleteModalConfirmText: {
    color: "#FCA5A5",
  },

  DefaultText: {

    fontSize: 20,
    fontFamily: Fonts.text,
    color: Colors.text

  },

  SelectFolderImage: {

    width: 120,
    height: 120,
    objectFit: "contain",

  },

  SelectFolderContainer: {

    display: "flex",
    alignItems: "center",
    justifyContent: "center",

    gap: 10,

    

  },
});
