import { BackHandler, KeyboardAvoidingView, Platform, View, Text, ActivityIndicator, Image, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { useDrawerStatus } from 'expo-router/drawer';
import { styles as Styles } from './AppStyles';
import FileDisplay from '@components/FileDisplay/FileDisplay';
import TrackPlayer from '@components/TrackPlayer/TrackPlayer';

import { useEffectEvent, useRef, useCallback, useState, useEffect } from 'react';

import {
  GetMusicFolder,
  ChooseMusicFolder,
  FilterMusicFolder,
  UpdateMusicQueue,
  IncrementToMusicQueue,
  GetNextMusicFromMusicQueue,
} from '@services/FileManager';

import { Directory, File } from 'expo-file-system';

import { useMusicPlayer } from '@services/AudioManager';
import { logError, logEvent } from '@services/AppLogger';

export default function App() {
  
  const [FolderPath, SetFolderPath] = useState<Directory[] | null | undefined>(undefined);
  const MusicFolder = FolderPath?.[FolderPath.length - 1];
  const CanGoBackInFolders = (FolderPath?.length ?? 0) > 1;
  const DrawerStatus = useDrawerStatus();

  const PlaybackFolderURI = useRef<string | null>(null);

  const [SearchQuery, SetSearchQuery] = useState("");
  
  const [FolderEntries, SetFolderEntries] = useState<(Directory|File)[]>([]);
  
  const { Track, Status, StopTrack, PlayTrack, TogglePlayback, SeekBy } = useMusicPlayer();

  useFocusEffect(useCallback(() => {
    try {
      const Folder = GetMusicFolder();
      SetFolderPath((Path) => {
        if (!Folder) return null;
        return Path?.[0]?.uri === Folder.uri ? Path : [Folder];
      });
    } catch (RestoreError) {
      logError('folder.restore.failed', RestoreError);
      SetFolderPath(null);
    }
  }, []));

  
  useEffect(() => {
    
    try {
      SetFolderEntries(MusicFolder ? FilterMusicFolder(MusicFolder) : []);

    } catch (ListError) {
      SetFolderEntries([]);
      logError('folder.scan.failed', ListError);

    }
    
  }, [MusicFolder]);


  const HandleChooseFolder = async () => {
    try {
      const Folder = await ChooseMusicFolder();
      SetFolderPath([Folder]);
      
    } catch (SelectionError) {
      logError('folder.picker.incomplete', SelectionError);
    }
  }

  const HandleEntrySelect = (Item: Directory | File) => {
    if (Item instanceof Directory) {
      logEvent('folder.enter');

      SetFolderPath((Path) => Path ? [...Path, Item] : Path);
      
    } else if (MusicFolder) {
      logEvent('library.trackSelected');
      
      UpdateMusicQueue(MusicFolder.uri, FolderEntries);
      
      PlaybackFolderURI.current = MusicFolder.uri;

      PlayTrack(Item);
      
    }
  };

  const HandleSearchChange = (Query: string) => {
    logEvent('library.searchChanged', { queryLength: Query.length });
    SetSearchQuery(Query);
  };

  const PlayNextTrack = () => {
    const FolderURI = PlaybackFolderURI.current;

    if (!Track || !FolderURI) return;

    logEvent('playback.nextTrack');
    IncrementToMusicQueue(FolderURI, Track.uri);

    const NextTrack = GetNextMusicFromMusicQueue(FolderURI);

    if (NextTrack) {
      PlayTrack(NextTrack);
    }
  };

  const PlayNextAfterFinish = useEffectEvent(PlayNextTrack);

  useEffect(() => {
    if (Status.didJustFinish) {
      logEvent('playback.trackFinished');
      PlayNextAfterFinish();
    }
  }, [Status.didJustFinish]);

  useFocusEffect(useCallback(() => {
    if (Platform.OS !== 'android' || !CanGoBackInFolders || DrawerStatus === 'open') return ;

    const Subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      logEvent('folder.back');
      SetFolderPath((Path) => Path && Path.length > 1 ? Path.slice(0, -1) : Path);
      return true;
    });

    return () => Subscription.remove();
  }, [CanGoBackInFolders, DrawerStatus]));

  
  return (
    <KeyboardAvoidingView
      behavior={Platform.select({ ios: 'padding', android: 'height' })}
      style={Styles.screen}
    >   
      <SafeAreaView style={Styles.MainContainer} edges={['left', 'right', 'bottom']}>
        

        {
          FolderPath === undefined ? 
          ( 
            <View>
              
              <ActivityIndicator
                  size="large"
                  color="#888888"
                  animating={true}
              />
              <Text style = {Styles.DefaultText}> Loading Music Folder... </Text>

            </View>
            
          ) 
          :
          (
            FolderPath?.length ?
              (<FileDisplay
                entries={FolderEntries}
                folderPath={FolderPath}
                searchQuery={SearchQuery}
                onSearchChange={HandleSearchChange}
                onEntrySelect={HandleEntrySelect}
              />)
            :
              (<Pressable style = {Styles.SelectFolderContainer} onPress = {HandleChooseFolder}>

                <Image source = {require("@assets/Images/Folder.png")} style = {Styles.SelectFolderImage} ></Image>
                <Text style = {Styles.DefaultText}> Choose Folder </Text>

              </Pressable>)
          )
        }

        {Track && (
          <TrackPlayer
            trackName={Track.name}
            status={Status}
            onStop={StopTrack}
            onTogglePlayback={TogglePlayback}
            onSeek={SeekBy}
            onNextTrack={PlayNextTrack}
          />
        )}

        

      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

