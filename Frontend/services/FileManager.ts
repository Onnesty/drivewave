import { Directory, File, Paths } from 'expo-file-system';
import { ENABLE_APP_LOGGING, logEvent } from './AppLogger';
import { AllowedMusicExtensions } from './NameFilter';
import type { FileSystemContent, FileSystemMapStruct } from '@app-types/FileManagerTypes';



const FileSystemMap = new File(Paths.document, "MusicFolderQueues.json");

const RootFolderFile = new File(Paths.document, "RootMusicFolder.txt");

function FolderContentLogger(Folder : Directory, Map: FileSystemMapStruct) : void { // Recursive BFS algorithm to log every file in the chosen root music folder 

    const ScanStart = ENABLE_APP_LOGGING ? performance.now() : 0;
    const Files = Folder.list();
    const FilterStart = ENABLE_APP_LOGGING ? performance.now() : 0;

    const Entries : FileSystemContent[] = [];  
    const Subfolders: Directory[] = [];

    Files.forEach(Item => {


        if (Item instanceof Directory) {
            Subfolders.push(Item);

            Entries.push({URI : Item.uri, Points: -1});

        } else if (Item instanceof File) {

            const Name = Item.name.toLowerCase();

            const DotIndex = Name.lastIndexOf('.');
            const HasMusicExtension = DotIndex > 0 &&
            AllowedMusicExtensions.has(Name.slice(DotIndex + 1).toLowerCase());

            if ( HasMusicExtension ) {
                Entries.push({URI: Item.uri, Points: 0});
            }

        }
        
    });

    if (ENABLE_APP_LOGGING) {
        const ScanEnd = performance.now();
        logEvent('folder.scan.completed', {
            scannedEntries: Files.length,
            matchingEntries: Entries.length,
            listMs: Math.round(FilterStart - ScanStart),
            filterMs: Math.round(ScanEnd - FilterStart),
        });
    }

    for (const Subfolder of Subfolders) {
        FolderContentLogger(Subfolder, Map);
    }

    logEvent('queue.sync', { folderEntries: Entries.length });
    Map[Folder.uri] = Entries;


    
}

export async function ChooseMusicFolder() : Promise<string> { 
    
    logEvent('folder.picker.open');

    if (!FileSystemMap.exists) FileSystemMap.create();
    
    const SelectedFolder = await Directory.pickDirectoryAsync();

    const Map = GetFileSystemMap();

    FolderContentLogger(SelectedFolder, Map);

    SaveFileSystemMap(Map);

    if (!RootFolderFile.exists) {
        RootFolderFile.create();
        
    }

    await RootFolderFile.write(SelectedFolder.uri);
    logEvent('folder.picker.saved');

    
    return SelectedFolder.uri;

}

export function GetFolderContents(FolderURI : string) : (Directory | File)[] {
    const LoadStart = ENABLE_APP_LOGGING ? performance.now() : 0;
    let Entries: FileSystemContent[] | undefined;

    if (!FileSystemMap.exists) {
        FileSystemMap.create();
    } else {
        Entries = GetFileSystemMap()[FolderURI];
    }

    const OutputArray = Entries?.map((Item) => {
        if (Item.Points != -1) return new File(Item.URI);
        return new Directory(Item.URI);
    }) ?? [];

    if (ENABLE_APP_LOGGING) {
        logEvent('get.folder.contents', {
            entryCount: OutputArray.length,
            elapsedMs: Math.round((performance.now() - LoadStart) * 1000) / 1000,
        });
    }

    return OutputArray;
}

export function GetRootMusicFolder() : string | null {
    logEvent('folder.restore');
    
    if (!RootFolderFile.exists) return null;

    return RootFolderFile.textSync();


}

export function GetFileSystemMap() : FileSystemMapStruct {
    logEvent('queue.read');

    if (!FileSystemMap.exists) return {};
    
    const LogJSON = FileSystemMap.textSync().trim();
    return LogJSON ? (JSON.parse(LogJSON) as FileSystemMapStruct) : {};
}

function SaveFileSystemMap(Map : FileSystemMapStruct) : void {
    const LogJSON = JSON.stringify(Map, null, 2);

    if (!FileSystemMap.exists) FileSystemMap.create();
    FileSystemMap.writeSync(LogJSON);
    logEvent('queue.saved');
}

export function ResetMusicFolder(): void {
    logEvent('folder.reset');
    if (FileSystemMap.exists) FileSystemMap.delete();
    if (RootFolderFile.exists) RootFolderFile.delete();
}


export function IncrementToMusicPoints( FolderURI: string, FileURI : string) {
    logEvent('queue.incrementPoints');
    
    const Map = GetFileSystemMap();
    
    if (Map[FolderURI] == undefined || Map[FolderURI] == null) return;

    const MatchingEntry = Map[FolderURI].find(Entry => Entry.URI === FileURI);

    if (MatchingEntry) {
        MatchingEntry.Points++;
        SaveFileSystemMap(Map);

    }

}

export function AddToFolder( FolderURI: string, FileURI: string) {
    logEvent('queue.addTrack');
    
    const Map = GetFileSystemMap();
    
    if (Map[FolderURI] == undefined || Map[FolderURI] == null) return;

    const MatchingEntry = Map[FolderURI].find(Entry => Entry.URI === FileURI);
    
    if (MatchingEntry) return;

    Map[FolderURI].push({ URI: FileURI , Points: 0});

    SaveFileSystemMap(Map);

}

export function DeleteFromMap( FolderURI: string, FileURI : string) {
    logEvent('queue.removeTrack');
    
    const Map = GetFileSystemMap();
    
    if (Map[FolderURI] == undefined || Map[FolderURI] == null) return false;

    const MatchingEntryIndex = Map[FolderURI].findIndex(Entry => Entry.URI === FileURI);

    if (MatchingEntryIndex != -1) {
        
        Map[FolderURI].splice(MatchingEntryIndex, 1);
        SaveFileSystemMap(Map);

    }


}

export function GetNextMusic( FolderURI : string) : File | null {
    logEvent('queue.selectNextTrack');
    
    const Map = GetFileSystemMap();
        
    if (Map[FolderURI] == undefined || Map[FolderURI] == null || Map[FolderURI].length == 0) return null;

    
    let LowestPoints = Number.MAX_VALUE;

    for (const LoggedEntry of Map[FolderURI]) {

        if (LoggedEntry.Points == -1) continue; // Skip if the points is -1 since it means that it is a Directory

        LowestPoints = Math.min(LowestPoints, LoggedEntry.Points);
    }

    const LowestPointEntries = Map[FolderURI].filter(Entry => Entry.Points === LowestPoints);

    const CandidateCount = LowestPointEntries.length;

    if (CandidateCount === 0) return null;

    const RandomIndex = Math.floor(Math.random() * CandidateCount)

    return new File(LowestPointEntries[RandomIndex].URI);
}


