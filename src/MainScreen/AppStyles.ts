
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
