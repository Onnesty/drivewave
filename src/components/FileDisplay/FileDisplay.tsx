import { Directory, File } from 'expo-file-system';
import { FlatList, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Colors } from '@theme/Theme';
import { Styles } from './FileDisplayStyles';

import { FilterMusicName } from '@services/NameFilter';

interface FileDisplayProps {
  entries: (Directory | File)[];
  folderPath: readonly Directory[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onEntrySelect: (entry: Directory | File) => void;
}

export default function FileDisplay({
  entries: Entries,
  folderPath: FolderPath,
  searchQuery: SearchQuery,
  onSearchChange: SetSearchQuery,
  onEntrySelect: HandleEntrySelect,
}: FileDisplayProps) {
  const FolderPathLabel = FolderPath
    .map((Folder) => (Folder.name || Folder.uri).replace(/^primary:/i, ""))
    .filter(Boolean)
    .join(" / ") || "Storage";
  const Query = SearchQuery.trim().toLowerCase();
  const VisibleEntries = Query
    ? Entries.filter((Entry) => Entry.name.toLowerCase().includes(Query))
    : Entries;

  return (
    <FlatList
      data={VisibleEntries}
      numColumns={1}
      keyExtractor={(Item) => Item.uri}
      style={Styles.List}
      ItemSeparatorComponent={() => <View style={Styles.ItemSeparator} />}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View>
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
          <View style={Styles.FolderPathBar}>
            <Image
              accessible={false}
              source={require("@assets/Images/MusicFolder.png")}
              style={Styles.FolderPathIcon}
              tintColor={Colors.accent}
            />
            <ScrollView
              style={Styles.FolderPathScroll}
              horizontal
              alwaysBounceHorizontal={false}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={Styles.FolderPathText} accessibilityLabel={`Folder path: ${FolderPathLabel}`}>
                {FolderPathLabel}
              </Text>
            </ScrollView>
          </View>
        </View>
      }
      ListEmptyComponent={
        Query ? <Text style={Styles.EmptyText}>No matching files or folders</Text> : undefined
      }
      renderItem={({ item: Item }) => (
        <View style={Styles.MusicFileContainer}>
          <TouchableOpacity onPress={() => HandleEntrySelect(Item)} style={Styles.MusicFile}>
            <Image
              source={Item instanceof Directory
                ? require("@assets/Images/MusicFolder.png")
                : require("@assets/Images/MusicFile.png")}
              style={Styles.FolderImage}
            />
            <Text style={Styles.FolderText} numberOfLines={2} ellipsizeMode="tail">
              {Item instanceof File ? FilterMusicName(Item.name) : Item.name}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={Styles.DeleteContainer}>
            <Image
              source={require("@assets/Images/Delete.png")}
              style={Styles.DeleteImage}
              tintColor={Colors.muted}
            />
          </TouchableOpacity>
        </View>
      )}
    />
  );
}
