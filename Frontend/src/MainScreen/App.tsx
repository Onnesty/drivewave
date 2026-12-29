import { Alert, BackHandler, KeyboardAvoidingView, Modal, Platform, Text, Image, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { useDrawerStatus } from 'expo-router/drawer';
import { styles as Styles } from './AppStyles';
import FileDisplay from '@components/FileDisplay/FileDisplay';
import FileDisplaySkeleton from '@components/FileDisplay/FileDisplaySkeleton';
import TrackPlayer from '@components/TrackPlayer/TrackPlayer';
import { MusicPlayerContext } from '@app/_layout';

import { useEffectEvent, useRef, useCallback, useState, useEffect, useContext } from 'react';

import {
  ChooseMusicFolder,
  IncrementToMusicPoints,
  GetNextMusic,
  GetRootMusicFolder,
  GetFolderContents,
  AddToFolder,
  DeleteFromMap,
} from '@services/FileManager';

import { Directory, File } from 'expo-file-system';
import { logError, logEvent } from '@services/AppLogger';

export default function App() {
  
  const [FolderPathURIs, SetFolderPathURIs] = useState<string[] | null | undefined>(undefined);
  const MusicFolderURI = FolderPathURIs?.[FolderPathURIs.length - 1]; // Current Folder
  const CanGoBackInFolders = (FolderPathURIs?.length ?? 0) > 1;
  const DrawerStatus = useDrawerStatus();
  
  const TrackFolderURI = useRef<string | null>(null) 
  // Stores the Folder of the Current Track so that the user can explore and have autoplay, since exploring would mean the Music Folder changing

  const [SearchQuery, SetSearchQuery] = useState("");
  
  const [FolderEntries, SetFolderEntries] = useState<(Directory|File)[]>([]);
  const [FileToDelete, SetFileToDelete] = useState<File | null>(null);

  const Context = useContext(MusicPlayerContext);
  if (Context === undefined) {
      throw new Error("Invalid usage of MusicPlayerContext");
  }

  const { Track, Status, StopTrack, PlayTrack, TogglePlayback, SeekBy } = Context;
  

  useFocusEffect(useCallback(() => { // Used to load the folders in FolderPathURIs upon load to define the Music Folder
    try {
      const RootFolderURI = GetRootMusicFolder();
      SetFolderPathURIs((Path) => {
        if (!RootFolderURI) return null;
        return Path?.[0] === RootFolderURI ? Path : [RootFolderURI];
      });
    } catch (RestoreError) {
      logError('folder.restore.failed', RestoreError);
      SetFolderPathURIs(null);
    }
  }, []));


  
  useEffect(() => { // Runs if MusicFolderURI is changed
    
    try {
      SetFolderEntries(MusicFolderURI ?  GetFolderContents(MusicFolderURI): []);

    } catch (ListError) {
      SetFolderEntries([]);
      logError('folder.scan.failed', ListError);

    }
    
  }, [MusicFolderURI]);


  const HandleChooseFolder = async () => {
    try {

      SetFolderPathURIs(undefined);
      const Folder = await ChooseMusicFolder();
      SetFolderPathURIs([Folder]);
      
    } catch (SelectionError) {
      logError('folder.picker.incomplete', SelectionError);
      SetFolderPathURIs(null);  // Set to null to toggle the select folder screen
    }
  }

  const HandleEntrySelect = (Item: Directory | File) => {
    if (Item instanceof Directory) {
      logEvent('folder.enter');

      SetFolderPathURIs((Path) => Path ? [...Path, Item.uri] : Path);
      
    } else if (MusicFolderURI) {
      logEvent('library.trackSelected');
           
      TrackFolderURI.current = MusicFolderURI;

      PlayTrack(Item);
      
    }
  };

  const HandleSearchChange = (Query: string) => {
    logEvent('library.searchChanged', { queryLength: Query.length });
    SetSearchQuery(Query);
  };

  const CloseDeleteModal = () => SetFileToDelete(null);

  const HandleDelete = () => {
    if (!FileToDelete) return;

    CloseDeleteModal();
    try {

      logEvent("track.delete");
      
      if (!FileToDelete.exists || !MusicFolderURI) return;

      FileToDelete.delete();
      DeleteFromMap(MusicFolderURI, FileToDelete.uri);
      

      SetFolderEntries((Entries) => 
        Entries.filter((Entry) => Entry.uri !== FileToDelete.uri)
      )
        
      // If the current File being played is the deleted file 
      if (Track && Track.uri === FileToDelete.uri) StopTrack();

    } catch (DeleteError) {
      logError('track.delete.failed', DeleteError);
      Alert.alert('Could not complete deletion');
    }
  };

  const PlayNextTrack = () => {
    const FolderURI = TrackFolderURI.current;

    if (!Track || !FolderURI) return;

    logEvent('playback.nextTrack');

    IncrementToMusicPoints(FolderURI, Track.uri);  

    const NextTrack = GetNextMusic(FolderURI);

    if (NextTrack) {
      PlayTrack(NextTrack);
    }
  };
  
  const HandleRandomPlay = () => {
    logEvent('music.randomplay');

    if (!MusicFolderURI) return;


    if (Track && TrackFolderURI.current) {
      IncrementToMusicPoints(TrackFolderURI.current, Track.uri);
    }

    const FolderURI = MusicFolderURI; // Current Folder, there could be another track playing from another folder

    const NextTrack = GetNextMusic(FolderURI);

    if (NextTrack) {
      HandleEntrySelect(NextTrack);
    }
  }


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
      SetFolderPathURIs((Path) => Path && Path.length > 1 ? Path.slice(0, -1) : Path);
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
          FolderPathURIs === undefined ? 
          <FileDisplaySkeleton />
          :
          (
            FolderPathURIs?.length ?
              (<FileDisplay
                Entries={FolderEntries}
                FolderPath={FolderPathURIs}
                SearchQuery={SearchQuery}
                OnSearchChange={HandleSearchChange}
                OnEntrySelect = {HandleEntrySelect}
                OnDelete={SetFileToDelete}
                OnRandomPlay={HandleRandomPlay}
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

        

        <Modal
          visible={FileToDelete !== null}
          transparent
          animationType="fade"
          onRequestClose={CloseDeleteModal}
        >
          <View style={Styles.DeleteModalOverlay}>
            <View style={Styles.DeleteModalCard} accessibilityViewIsModal>
              <Text accessibilityRole="header" style={Styles.DeleteModalTitle}>
                {`Delete File ?`}
              </Text>
              <Text style={Styles.DeleteModalMessage}>
                {FileToDelete?.name} will be permanently deleted from this device.
              </Text>
              <View style={Styles.DeleteModalActions}>
                <Pressable accessibilityRole="button" style={Styles.DeleteModalButton} onPress={CloseDeleteModal}>
                  <Text style={Styles.DeleteModalButtonText}>Cancel</Text>
                </Pressable>
                <Pressable accessibilityRole="button" style={Styles.DeleteModalButton} onPress={HandleDelete}>
                  <Text style={[Styles.DeleteModalButtonText, Styles.DeleteModalConfirmText]}>Delete</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

