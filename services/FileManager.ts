import { Directory, File, Paths } from 'expo-file-system';
import { ENABLE_APP_LOGGING, logEvent } from './AppLogger';
import { AllowedMusicExtensions } from './NameFilter';


const AssignedMusicFolder = new File(Paths.document, "MusicFolderURI.txt");

const MusicQueues = new File(Paths.document, "MusicFolderQueues.json");

interface Track {
    URI: string;
    Points: number; 
}

type QueueObject = Record<string, Track[]>;


export async function ChooseMusicFolder() : Promise<Directory> {
    logEvent('folder.picker.open');

    const Folder = await Directory.pickDirectoryAsync();

    if (!AssignedMusicFolder.exists) AssignedMusicFolder.create();
    AssignedMusicFolder.writeSync(Folder.uri);
    logEvent('folder.picker.saved');

    return Folder;

}

export function GetMusicFolder() : Directory | null {
    logEvent('folder.restore');

    if (!AssignedMusicFolder.exists) return null;

    const Uri = AssignedMusicFolder.textSync().trim();
    if (!Uri) return null;

    const Folder = new Directory(Uri);
    return Folder.exists ? Folder : null;

}

export function ResetMusicFolder(): void {
    logEvent('folder.reset');
    if (MusicQueues.exists) MusicQueues.delete();
    if (AssignedMusicFolder.exists) AssignedMusicFolder.delete();
}

export function FilterMusicFolder(Folder : Directory) : (File| Directory)[] {
    const ScanStart = ENABLE_APP_LOGGING ? performance.now() : 0;
    const Entries = Folder.list();
    const FilterStart = ENABLE_APP_LOGGING ? performance.now() : 0;
    const MusicEntries = Entries.filter(
        (Entry) => {
            if (Entry instanceof Directory) return true;

            const Name = Entry.name.toLowerCase();

            return [...AllowedMusicExtensions].some((Extension) => Name.endsWith(`.${Extension}`));
        }
    );

    if (ENABLE_APP_LOGGING) {
        const ScanEnd = performance.now();
        logEvent('folder.scan.completed', {
            scannedEntries: Entries.length,
            matchingEntries: MusicEntries.length,
            listMs: Math.round(FilterStart - ScanStart),
            filterMs: Math.round(ScanEnd - FilterStart),
        });
    }

    return MusicEntries;
}

export function GetMusicQueues() : QueueObject {
    logEvent('queue.read');

    if (!MusicQueues.exists) return {};
    
    const Text = MusicQueues.textSync().trim();
    return Text ? (JSON.parse(Text) as QueueObject) : {};
}

function SaveMusicQueues(Obj : QueueObject) : void {
    const Text = JSON.stringify(Obj, null, 2);

    if (!MusicQueues.exists) MusicQueues.create();
    MusicQueues.writeSync(Text);
    logEvent('queue.saved');
}

export function UpdateMusicQueue(FolderURI: string, Entries: (File | Directory)[]): void {
    logEvent('queue.sync', { folderEntries: Entries.length });
    
    const Queues = GetMusicQueues();
    const SavedTracks = Queues[FolderURI];
    const SavedTracksByURI = new Map(SavedTracks?.map(Track => [Track.URI, Track]));
    const CurrentURIs = new Set(
        Entries.filter((Entry) => Entry instanceof File).map(Entry => Entry.uri)
    );
    const CurrentTracks = Array.from(CurrentURIs, URI => SavedTracksByURI.get(URI) ?? { URI, Points: 0 });

    if (SavedTracks?.length === CurrentTracks.length &&
        CurrentTracks.every(Track => SavedTracksByURI.has(Track.URI))) return;

    Queues[FolderURI] = CurrentTracks;
    SaveMusicQueues(Queues);
}

export function IncrementToMusicQueue( DirectoryName: string, FileURI : string) {
    logEvent('queue.incrementPoints');
    
    const QueueObject = GetMusicQueues();
    
    if (QueueObject[DirectoryName] == undefined || QueueObject[DirectoryName] == null) return;

    const SelectedTrack = QueueObject[DirectoryName].find(Item => Item.URI === FileURI);

    if (SelectedTrack) {
        SelectedTrack.Points++
        SaveMusicQueues(QueueObject);

    }

}

export function AddToMusicQueue( DirectoryName: string, FileURI: string) {
    logEvent('queue.addTrack');
    
    const QueueObject = GetMusicQueues();
    
    if (QueueObject[DirectoryName] == undefined || QueueObject[DirectoryName] == null) return;

    const Index = QueueObject[DirectoryName].findIndex(Item => Item.URI === FileURI);
    
    if (Index != -1) return;

    QueueObject[DirectoryName].push({ URI: FileURI , Points: 0});

    SaveMusicQueues(QueueObject);

}

export function RemoveFromMusicQueue( DirectoryName: string, FileURI : string) {
    logEvent('queue.removeTrack');
    
    const QueueObject = GetMusicQueues();
    
    if (QueueObject[DirectoryName] == undefined || QueueObject[DirectoryName] == null) return;

    const Index = QueueObject[DirectoryName].findIndex(Item => Item.URI === FileURI);

    if (Index != -1) {
        
        QueueObject[DirectoryName].splice(Index, 1);
        SaveMusicQueues(QueueObject);

    }
    
}

export function GetNextMusicFromMusicQueue( DirectoryName : string) : File | null {
    logEvent('queue.selectNextTrack');
    
    const QueueObject = GetMusicQueues();
        
    if (QueueObject[DirectoryName] == undefined || QueueObject[DirectoryName] == null || QueueObject[DirectoryName].length == 0) return null;

    
    let LowestPoints = Number.MAX_VALUE;

    for (const TrackObj of QueueObject[DirectoryName]) {
        LowestPoints = Math.min(LowestPoints, TrackObj.Points);
    }

    const ChosenMusicArray = QueueObject[DirectoryName].filter(Item => Item.Points === LowestPoints);
    
    const ArraySize = ChosenMusicArray.length;

    const RandomIndex = Math.floor(Math.random() * ArraySize)

    return new File(ChosenMusicArray[RandomIndex].URI);
}

export function DeleteFile(URI : string) : boolean {
    logEvent('file.delete');

    
    
    return true;
}


