import { Directory, File, Paths } from 'expo-file-system';
import type { SyncProfile, SyncProfileMap } from '@app-types/FileSyncerTypes';
import type { DriveChange, DriveChangesResponse } from '@app-types/GoogleDriveTypes';


const SyncData = new File(Paths.document, "SyncData.txt");


export async function InitializeDriveSync() { 

    if (!SyncData.exists) SyncData.create();






}


export async function CheckDriveChanges() {
    
}