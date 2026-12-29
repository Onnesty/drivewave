
import { useState, useCallback, useEffect } from "react";
import { FlatList, Image, Text, TextInput, TouchableOpacity, View, Platform, BackHandler } from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from "@theme/Theme";
import { Styles } from "./DrivePageStyles";

import { ConnectToDrive, GetDriveFiles, SetDriveRootFolderID, GetDriveRootFolderID, IsDriveRootFolderSet } from "@services/GoogleDrive";
import type { DriveFolderData } from '@app-types/GoogleDriveTypes';
import { SignIn, IsSignedIn } from "@services/GoogleAuth";
import { FilterMusicName } from "@services/NameFilter";
import { logEvent, logError } from "@services/AppLogger";
import FileDisplaySkeleton from "@components/FileDisplay/FileDisplaySkeleton";
import { useDrawerStatus } from "expo-router/build/layouts/Drawer.js";
import { useFocusEffect } from "expo-router";


export default function DrivePage() {

    const DrawerStatus = useDrawerStatus();

    const RootFolderID = GetDriveRootFolderID();
    
    const [FolderPath, SetFolderPath] = useState<string[]>([RootFolderID]); 
    const CurrentFolderID = FolderPath?.[FolderPath.length - 1]; // Current Folder
    const CanGoBackInFolders = (FolderPath?.length ?? 0) > 1;
    
    const [Entries, SetEntries] = useState<DriveFolderData[] | undefined>([]); // Setting to undefined will toggle the skeleton loader
    const [SearchQuery, SetSearchQuery] = useState("");
    const [Connected, SetConnected] = useState(false); // Is connected to Google, not Drive
    
    const [IsRootFolderSet, SetIsRootFolderSet] = useState(IsDriveRootFolderSet());

    const [Refreshing, ToggleRefreshing] = useState<boolean>(false);


    /*
    TODO: Reset Drive Root Folder in the settings does not reset in the Drive Page, only updates when app is reset
    CAUSE: The UseStates keeping their states
    */



    const RefreshDrive = async () => {

        ToggleRefreshing(true);

        await LoadDrive(CurrentFolderID);

        ToggleRefreshing(false);

    }

    const HandleFolderSelect = (FolderID : string) => {
        SetFolderPath(Path => [...Path, FolderID]);
        LoadDrive(FolderID);
    }


    const LoadDrive = async (FolderID : string) => {
        
        SetEntries(undefined); // Toggle the skeleton loader
        const DriveFiles = await GetDriveFiles(FolderID);
        SetEntries(DriveFiles);
        
    };

    const ConnectDrive = async () => {
        const IsSignedIn = await SignIn();
        if (!IsSignedIn) return;
        SetConnected(true);
        await ConnectToDrive();
        await LoadDrive(CurrentFolderID);
       
    };

    const HandleSetRootFolder = () => { // This also triggers the drive sync since a root folder is defined 
        

        SetEntries(undefined); // Toggle the skeleton loader
        
        SetDriveRootFolderID(CurrentFolderID);
        SetIsRootFolderSet(true);
        SetFolderPath([CurrentFolderID]);
    }

    const Query = SearchQuery.trim().toLowerCase();
    const VisibleEntries = Query
        ? Entries?.filter((Entry) => Entry.Name.toLowerCase().includes(Query))
        : Entries;
    


    useFocusEffect(useCallback(() => { 
        let Active = true;

        const RestoreDrive = async () => {
            
            logEvent("drive.folder.restore");
            
            if (!IsSignedIn()) return;

            if (Active) SetConnected(true); 

            await ConnectToDrive();
            if (!Active) return;

            await LoadDrive(CurrentFolderID);

            
        };

        void RestoreDrive().catch((error) => {
            logError("Drive restore failed", error);
            if (Active) SetConnected(false);
        });

        return () => {
            Active = false;
        };
    }, [CurrentFolderID]));



    useFocusEffect(useCallback(() => {
        if (Platform.OS !== 'android' || !CanGoBackInFolders || DrawerStatus === 'open') return ;

            const Subscription = BackHandler.addEventListener('hardwareBackPress', () => {
            logEvent('drive.folder.back');
            SetFolderPath((Path) => Path && Path.length > 1 ? Path.slice(0, -1) : Path);
            return true;
        });

        return () => Subscription.remove();
    }, [CanGoBackInFolders, DrawerStatus]));
  

    return ( 
    
    <SafeAreaView  style = {Styles.MainContainer} edges={['left', 'right', 'bottom']}> 
        

        {!Connected &&

            <TouchableOpacity style={Styles.SignInButton} onPress={() => { void ConnectDrive(); }}>
                    <Image style={Styles.DriveImage} source={require("@assets/Images/Drive.png")} tintColor={Colors.accent} />
                    <Text style={Styles.Text}> Connect to Google Drive </Text>
            </TouchableOpacity>

        }
        

        {Connected && 
            
            ( Entries ===  undefined ?

                <FileDisplaySkeleton/>
                :
                <FlatList
                    data={VisibleEntries}
                    keyExtractor={(Item) => Item.ID}
                    style={Styles.List}
                    ItemSeparatorComponent={() => <View style={Styles.ItemSeparator} />}
                    keyboardShouldPersistTaps="handled"
                    refreshing = {Refreshing}
                    onRefresh={() => {void RefreshDrive();} }
                    ListHeaderComponent={

                        <>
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

                            { !IsRootFolderSet &&
                                        
                                <TouchableOpacity style = {Styles.SetRootFolderContainer}
                                onPress = {HandleSetRootFolder}
                                >
                                    <Image style = {Styles.SetRootFolderImage} source = {require("@assets/Images/Settings.png")} tintColor={Colors.accent}></Image>
                                    <Text style = {Styles.SetRootFolderText}> Set as Root Folder </Text>      
                                </TouchableOpacity>                         
                            
                            }




                        </>
                        
                    }
                    ListEmptyComponent={Connected && Query
                        ? <Text style={Styles.EmptyText}>No matching files or folders</Text>
                        : undefined}
                    renderItem={({ item: Item }) => (
                        <TouchableOpacity
                            onPress={() => { if (Item.Type === "Folder") HandleFolderSelect(Item.ID); }}
                            style={Styles.DriveFile}
                            disabled={Item.Type !== "Folder"}
                        >
                            <Image
                                source={Item.Type === "Folder"
                                    ? require("@assets/Images/MusicFolder.png")
                                    : require("@assets/Images/MusicFile.png")}
                                style={Styles.FolderImage}
                            />
                            <Text style={Styles.FolderText} numberOfLines={2} ellipsizeMode="tail">
                                {Item.Type === "Music" ? FilterMusicName(Item.Name) : Item.Name}
                            </Text>
                        </TouchableOpacity>
                    )}
                />
            )

        }

    </SafeAreaView>
    
    )   
}
