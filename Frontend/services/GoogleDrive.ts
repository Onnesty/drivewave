import { GoogleSignin, GetTokensResponse } from "@react-native-google-signin/google-signin";
import * as SecureStorage from "expo-secure-store"
import { logEvent, logError } from "./AppLogger";
import { AllowedMusicExtensions } from "./NameFilter";

const DRIVE_API = 'https://www.googleapis.com/drive/v3';

const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.readonly';

const GOOGLE_TOKEN_KEY = "GoogleAccessToken";



export async function SaveToken(Key : string, Value : string) : Promise <void> {
    await SecureStorage.setItemAsync(Key, Value);
}

export async function GetToken(Key : string) : Promise<string | null> {
    return await SecureStorage.getItemAsync(Key);
}


interface DriveDataStruct {

    id : string,
    name : string,
    mimeType : string,
    modifiedTime : string,

}



export interface DriveFolderData {
    
    ID : string,
    Name : string,
    Type : "Folder" | "Music",
}


export async function ConnectToDrive() : Promise<void> {

    logEvent("drive.connect");

    try {

        const User = GoogleSignin.getCurrentUser();

        if (!User?.scopes.includes(DRIVE_SCOPE)) {
            await GoogleSignin.addScopes({scopes: [DRIVE_SCOPE]});
        }

        const AccessObj : GetTokensResponse = await GoogleSignin.getTokens(); 
        
        await SaveToken(GOOGLE_TOKEN_KEY, AccessObj.accessToken);

    } catch (error) {

        logError("Drive connection error", error);

    }

    

}

function DiscernFileType(Name : string, MimeType : string) : "Folder" | "Music" | null {
    
    const Index = MimeType.lastIndexOf('.');

    const NameDotIndex = Name.lastIndexOf('.');

    if (Index == -1) return null;

    if (MimeType.slice(Index + 1).toUpperCase() === "FOLDER") {
        return "Folder";

    } else if (
        MimeType.startsWith("audio/") &&
        AllowedMusicExtensions.has(Name.slice(NameDotIndex + 1).toLowerCase())
    ) {

        return "Music";

    } else {

        return null;

    }


}

export async function GetDriveFiles(FolderID : string = "root") : Promise<DriveFolderData[]>  {

    logEvent("get.drive.files");

    try {

        const Token = await GetToken(GOOGLE_TOKEN_KEY);

        if (Token === null) throw new Error("Null Token");
        
        const params = new URLSearchParams({
            q: `'${FolderID}' in parents and trashed = false`,
            fields: 'files(id,name,mimeType,size,modifiedTime)',
            pageSize: '100',
            orderBy: 'folder,name'
        });

        const Response = await fetch(`${DRIVE_API}/files?${params}`, { headers : {
            Authorization: `Bearer ${Token}`
        }})

        if (!Response.ok) 
            throw new Error(await Response.text());
        

        const Data : DriveDataStruct[] = await Response.json();

        return Data.map<DriveFolderData | null>(Item => {

            const DataType = DiscernFileType(Item.name, Item.mimeType); 

            if (DataType == null) return null;


            return {
                ID: Item.id,
                Name: Item.name,
                Type: DataType,
            }
            
        }).filter((Item) => Item != null);




    } catch (error) {

        logError("Getting Drive files error", error);

        return [];

    }

    

}
