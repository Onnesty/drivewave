
import { useCallback, useEffect, useState, useContext } from "react";
import { AccessibilityInfo, Animated, Image, Platform, Pressable, SectionList, Text, View, useAnimatedValue } from "react-native";
import { Paths } from "expo-file-system";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GetFileSystemMap, ResetMusicFolder } from "@services/FileManager";
import { logError, logEvent } from "@services/AppLogger";
import { Styles } from "./SettingsStyles";
import { FilterMusicName } from "@services/NameFilter";
import { MusicPlayerContext } from "@app/_layout";
import { UnsetDriveRootFolderID } from "@services/GoogleDrive";

function ReadQueueSections() {
  const Sections = Object.entries(GetFileSystemMap()).map( ([FolderURI, Tracks]) => {
    
    const Points = Tracks.reduce((Total, CurrentTrack) => {
      
      if (CurrentTrack.Points == -1) return Total;

      return Total + CurrentTrack.Points;

    }
    , 0);
  

    return {
      key: FolderURI,
      Name: Paths.basename(FolderURI) || FolderURI,
      TotalPoints: Points,
      data: Tracks.filter(Item => Item.Points >= 0)
    }

  }).filter((Item => Item.TotalPoints != 0));

  logEvent('settings.queueSectionsLoaded', { folderCount: Sections.length });
  return Sections;
}

export default function SettingsPage() {
  const [Toast, SetToast] = useState<{ Message: string } | null>(null);
  const [QueueSections, SetQueueSections] = useState<ReturnType<typeof ReadQueueSections> | "error" | null>(null);
  const [ExpandedFolders, SetExpandedFolders] = useState<ReadonlySet<string>>(new Set());
  const QueuesExpanded = QueueSections !== null;
  const ToastOpacity = useAnimatedValue(0);
  const { bottom: BottomInset } = useSafeAreaInsets();

  const Context = useContext(MusicPlayerContext);
  if (Context === undefined) {
    throw new Error("Invalid usage of MusicPlayerContext");
  }

  const { Track, StopTrack } = Context;


  useFocusEffect(useCallback(() => {
    SetToast(null);
    SetQueueSections(null);
  }, []));

  useEffect(() => { // Toast Fade in/out logic
    if (!Toast) {
      ToastOpacity.setValue(0);
      return;
    }

    if (Platform.OS === "ios") {
      AccessibilityInfo.announceForAccessibility(Toast.Message);
    }

    const UseNativeDriver = Platform.OS !== "web";
    const Fade = Animated.sequence([
      Animated.timing(ToastOpacity, { toValue: 1, duration: 180, useNativeDriver: UseNativeDriver }),
      Animated.delay(3600),
      Animated.timing(ToastOpacity, { toValue: 0, duration: 220, useNativeDriver: UseNativeDriver }),
    ]);

    Fade.start(({ finished: Finished }) => {
      if (Finished) SetToast((CurrentToast) => CurrentToast === Toast ? null : CurrentToast);
    });

    return () => Fade.stop();
  }, [Toast, ToastOpacity]);

  const HandleResetMusicFolder = () => {
    try {
      ResetMusicFolder();
      if (QueuesExpanded) SetQueueSections([]);
      if (Track) StopTrack();
      
      SetToast({ Message: "Music folder and queues cleared." });
      

    } catch (ResetError) {
      logError('folder.reset.failed', ResetError);
      SetQueueSections(null);
      SetToast({ Message: "Could not reset the music folder and queues. Try again." });
    }
  }

  const HandleResetDriveFolder = () => {
    
    UnsetDriveRootFolderID();
    SetToast({ Message: "Reset Drive Root Folder" });
      
  }

  const ToggleMusicQueues = () => {
    logEvent('settings.queueListToggled', { expanded: !QueuesExpanded });
    if (QueuesExpanded) {
      SetQueueSections(null);
      return;
    }

    try {
      SetQueueSections(ReadQueueSections());
      SetExpandedFolders(new Set());
      
    } catch (Error) {
      logError('settings.queueSections.failed', Error);
      SetQueueSections("error");
    }
  }

  const ToggleQueueFolder = (FolderURI: string) => {
    logEvent('settings.queueFolderToggled', { expanded: !ExpandedFolders.has(FolderURI) });
    SetExpandedFolders((Current) => {
      const Next = new Set(Current);
      if (Next.has(FolderURI)) {
        Next.delete(FolderURI);
      } else {
        Next.add(FolderURI);
      }
      return Next;
    });
  }

  return (
    <View style={Styles.Screen}>
      
      <Pressable
        accessibilityRole="button"
        onPress={HandleResetMusicFolder}
        style={({ pressed: Pressed }) => [Styles.SettingsButton, Pressed && Styles.Pressed]}
      >
        <Image source={require("@assets/Images/Reset.png")} style={Styles.SettingsIcon} />
        <Text style={Styles.ButtonText}>Reset Music Folder</Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={HandleResetDriveFolder}
        style={({ pressed: Pressed }) => [Styles.SettingsButton, Pressed && Styles.Pressed]}
      >
        <Image source={require("@assets/Images/Reset.png")} style={Styles.SettingsIcon} />
        <Text style={Styles.ButtonText}>Reset Drive Root Folder</Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: QueuesExpanded }}
        onPress={ToggleMusicQueues}
        style={({ pressed: Pressed }) => [Styles.SettingsButton, Pressed && Styles.Pressed]}
      >
        <Image source={require("@assets/Images/MusicFolder.png")} style={Styles.SettingsIcon} />
        <Text style={[Styles.ButtonText, Styles.QueueButtonLabel]}>Music Queues</Text>
        <Image
          source={require("@assets/Images/Down.png")}
          style={[Styles.QueueChevron, QueuesExpanded && Styles.QueueChevronExpanded]}
        />
      </Pressable>

      {QueueSections === "error" ? (
        <Text style={Styles.QueueMessage} accessibilityLiveRegion="polite">
          Could not load the saved music queues.
        </Text>
      ) : QueueSections && (
        <SectionList
          style={Styles.QueueList}
          contentContainerStyle={{ paddingBottom: BottomInset }}
          sections={QueueSections.map((Section) => {
            const Collapsed = !ExpandedFolders.has(Section.key);
            return { ...Section, Collapsed, data: Collapsed ? [] : Section.data };
          })}
          stickySectionHeadersEnabled={false}
          keyExtractor={(Track, Index) => `${Track.URI}-${Index}`}
          ListEmptyComponent={<Text style={Styles.QueueMessage}>No music queues saved yet.</Text>}
          renderSectionHeader={({ section }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: !section.Collapsed }}
              onPress={() => ToggleQueueFolder(section.key)}
              style={({ pressed: Pressed }) => [Styles.QueueFolder, Pressed && Styles.Pressed]}
            >
              <Image
                accessible={false}
                source={require("@assets/Images/MusicFolder.png")}
                style={Styles.QueueFolderIcon}
              />
              <Text style={Styles.QueueFolderName}>{section.Name}</Text>
              <Text style={Styles.QueuePoints}>{section.TotalPoints} total pts</Text>
              <Image
                accessible={false}
                source={require("@assets/Images/Down.png")}
                style={[Styles.QueueChevron, !section.Collapsed && Styles.QueueChevronExpanded]}
              />
            </Pressable>
          )}
          renderSectionFooter={({ section }) => !section.Collapsed && section.data.length === 0
            ? <Text style={Styles.QueueMessage}>No tracks in this queue.</Text>
            : null}
          renderItem={({ item: Track }) => (
            <View style={Styles.QueueTrack}>
              <Text style={Styles.QueueTrackName}>
                {FilterMusicName(Paths.basename(Track.URI) || Track.URI)}
              </Text>
              <Text style={Styles.QueuePoints}>{Track.Points} pts</Text>
            </View>
          )}
        />
      )}
      
      <View
        accessibilityLiveRegion="polite"
        pointerEvents="none"
        style={[Styles.ToastContainer, { bottom: BottomInset + 20 }]}
      >
        {Toast && (
          <Animated.View style={[Styles.ToastCard, { opacity: ToastOpacity }]}>
            <Text style={Styles.ToastText}>{Toast.Message}</Text>
          </Animated.View>
        )}
      </View>
    </View>
  );
}
