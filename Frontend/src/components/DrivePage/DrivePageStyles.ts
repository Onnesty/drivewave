import { StyleSheet } from "react-native";
import { Colors, Fonts } from "@theme/Theme";

export const Styles = StyleSheet.create({

    List: {
        alignSelf: "stretch",
        paddingHorizontal: 30,
        flex: 1,
    },

    ItemSeparator: {
        height: 2,
    },

    SearchContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-start",
        gap: 10,
        marginBottom: 8,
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

    SetRootFolderContainer : {
        
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,

        backgroundColor: Colors.drawerBackground,
        paddingVertical: 8,
        borderRadius: 8,
    },

    SetRootFolderImage : {
        width: 24,
        height: 24,
        objectFit: "contain",
    },
    SetRootFolderText : {
        color: Colors.text,
        fontFamily: Fonts.text,
        fontSize: 16,
    },

    EmptyText: {
        color: Colors.text,
        fontFamily: Fonts.text,
        fontSize: 20,
    },

    DriveFile: {
        alignItems: "center",
        flexDirection: "row",
        minHeight: 70,
        gap: 10,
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

    MainContainer : {
        
        alignItems: "center",
        justifyContent: "center",

        flex: 1,


    },

    SignInButton : {
        display:"flex",
        alignItems: "center",
        justifyContent: "center",


    },

    DriveImage : {
        width: 128,
        height: 128,
        objectFit: "contain",

    },

    Text : {
        color: Colors.text,
        fontSize: 24,
        fontFamily: Fonts.text,
    }
})
