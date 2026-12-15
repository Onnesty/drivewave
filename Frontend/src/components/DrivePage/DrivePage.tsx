
import { useState } from "react";
import { FlatList, Image, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from "@theme/Theme";
import { Styles } from "./DrivePageStyles";

import { ConnectToDrive, DriveFolderData, GetDriveFiles } from "@services/GoogleDrive";
import { SignIn } from "@services/GoogleAuth";
import { FilterMusicName } from "@services/NameFilter";

export default function DrivePage() {
    
    const [Entries, SetEntries] = useState<DriveFolderData[]>([]);
    const [SearchQuery, SetSearchQuery] = useState("");
    const [Connected, SetConnected] = useState(false);

    const LoadDrive = async (FolderID = "root") => {
        const DriveFiles = await GetDriveFiles(FolderID);
        SetEntries(DriveFiles);
    };

    const ConnectDrive = async () => {
        await SignIn();
        await ConnectToDrive();
        await LoadDrive();
        SetConnected(true);
    };

    const Query = SearchQuery.trim().toLowerCase();
    const VisibleEntries = Query
        ? Entries.filter((Entry) => Entry.Name.toLowerCase().includes(Query))
        : Entries;


    return ( 
    
    <SafeAreaView  style = {Styles.MainContainer} edges={['left', 'right', 'bottom']}> 
        
        <FlatList
            data={VisibleEntries}
            keyExtractor={(Item) => Item.ID}
            style={Styles.List}
            ItemSeparatorComponent={() => <View style={Styles.ItemSeparator} />}
            keyboardShouldPersistTaps="handled"
            ListHeaderComponent={
                <View>
                    <TouchableOpacity style={Styles.SignInButton} onPress={() => { void ConnectDrive(); }}>
                        <Image style={Styles.DriveImage} source={require("@assets/Images/Drive.png")} tintColor={Colors.accent} />
                        <Text style={Styles.Text}>{Connected ? "Refresh Google Drive" : "Connect to Google Drive"}</Text>
                    </TouchableOpacity>
                    {Connected && (
                        <View style={Styles.SearchContainer}>
                            <Image source={require("@assets/Images/Search.png")} style={Styles.SearchImage} tintColor={Colors.text} />
                            <TextInput
                                style={Styles.SearchInput}
                                value={SearchQuery}
                                onChangeText={SetSearchQuery}
                                placeholder="Search this folder"
                                placeholderTextColor={Colors.muted}
                                accessibilityLabel="Search this folder"
                                autoCapitalize="none"
                                autoCorrect={false}
                            />
                        </View>
                    )}
                </View>
            }
            ListEmptyComponent={Connected && Query
                ? <Text style={Styles.EmptyText}>No matching files or folders</Text>
                : undefined}
            renderItem={({ item: Item }) => (
                <TouchableOpacity
                    onPress={() => { if (Item.Type === "Folder") void LoadDrive(Item.ID); }}
                    style={Styles.DriveFile}
                    disabled={Item.Type !== "Folder"}
                >
                    <Image
                        source={Item.Type === "Folder"
                            ? require("@assets/Images/MusicFolder.png")
                            : require("@assets/Images/MusicFile.png")}
                        style={Styles.FolderImage}
                        tintColor={Colors.accent}
                    />
                    <Text style={Styles.FolderText} numberOfLines={2} ellipsizeMode="tail">
                        {Item.Type === "Music" ? FilterMusicName(Item.Name) : Item.Name}
                    </Text>
                </TouchableOpacity>
            )}
        />
    </SafeAreaView>
    
    )   
}
