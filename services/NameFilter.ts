
import audioExtensions from 'audio-extensions';

export const AllowedMusicExtensions = new Set([...audioExtensions, 'm4a']);


export function FilterMusicName(Name : string) : string {
    
    const DotIndex = Name.lastIndexOf('.');
    const HasMusicExtension = DotIndex > 0 &&
    AllowedMusicExtensions.has(Name.slice(DotIndex + 1).toLowerCase());

    Name = HasMusicExtension ? Name.slice(0, DotIndex) : Name;
    
    return Name.replace(/_/g, " ") // Remove _
                .replace(/\s*\([^()]*\)/g, "") // Remove ( );
    
}

