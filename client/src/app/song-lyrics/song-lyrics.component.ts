import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SongService } from '../shared/services/song.service';
import { Song } from '../shared/models/song';

interface FormattedLine {
  chordLine: string;
  lyricsLine: string;
}

@Component({
  selector: 'app-song-lyrics',
  templateUrl: './song-lyrics.component.html',
  styleUrls: ['./song-lyrics.component.scss']
})
export class SongLyricsComponent implements OnInit {
  song: Song | null = null;
  segments: { chord: string, text: string }[] = [];
  formattedLines: FormattedLine[] = [];

  constructor(
    private route: ActivatedRoute, 
    private songService: SongService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const songId = params['id'];
      if (songId) {
        this.loadSongDetails(songId);
      }
    });
  }

  loadSongDetails(songId: string): void {
    this.songService.getSongById(songId).subscribe({
      next: (song) => {
        this.song = song;
        console.log('Loaded song:', song);
        
        // Parse lyrics into segments
        this.segments = this.parseLyrics(song.lyrics);
        console.log('Parsed segments:', this.segments);
        
        // Format for better display
        this.formattedLines = this.formatLyricsWithChords(song.lyrics);
        console.log('Formatted lines:', this.formattedLines);
      },
      error: (error) => {
        console.error('Error loading song:', error);
      }
    });
  }

  // Enhanced function to parse lyrics into segments of chord and text
  parseLyrics(lyrics: string): { chord: string, text: string }[] {
    if (!lyrics) {
      return [];
    }

    const segments: { chord: string, text: string }[] = [];
    const regex = /\[([^\]]+)\]/g;
    let match;
    let lastIndex = 0;

    while ((match = regex.exec(lyrics)) !== null) {
      const chord = match[1];
      const textBefore = lyrics.slice(lastIndex, match.index);

      // Add text segment if there's text before the chord
      if (textBefore.trim()) {
        segments.push({ chord: '', text: textBefore });
      }

      // Add chord segment
      segments.push({ chord, text: '' });
      lastIndex = regex.lastIndex;
    }

    // Add any remaining text after the last chord
    const remainingText = lyrics.slice(lastIndex);
    if (remainingText.trim()) {
      segments.push({ chord: '', text: remainingText });
    }

    return segments;
  }

  // Improved function to format lyrics with chords positioned above text
  formatLyricsWithChords(lyrics: string): FormattedLine[] {
    if (!lyrics) {
      return [];
    }

    const lines = lyrics.split('\n');
    const formattedLines: FormattedLine[] = [];

    lines.forEach(line => {
      if (!line.trim()) {
        // Empty line - preserve spacing
        formattedLines.push({
          chordLine: '',
          lyricsLine: ''
        });
        return;
      }

      // Check if line has any chords
      if (!line.includes('[')) {
        // No chords in this line
        formattedLines.push({
          chordLine: '',
          lyricsLine: this.escapeHtml(line)
        });
        return;
      }

      // Parse chords and build both lines
      const result = this.parseLineWithChords(line);
      formattedLines.push(result);
    });

    return formattedLines;
  }

  // Helper function to parse a single line and create chord/lyric lines
  private parseLineWithChords(line: string): FormattedLine {
    const chordPositions: { position: number, chord: string }[] = [];
    let cleanLine = '';
    let currentPos = 0;

    // Regex to match [Chord] patterns
    const regex = /\[([^\]]+)\]/g;
    let match;
    let lastIndex = 0;

    // Extract chords and build clean lyrics line
    while ((match = regex.exec(line)) !== null) {
      // Add text before this chord
      const textBefore = line.slice(lastIndex, match.index);
      cleanLine += textBefore;
      
      // Record chord position (where it should appear in the clean line)
      chordPositions.push({
        position: cleanLine.length,
        chord: match[1]
      });
      
      lastIndex = match.index + match[0].length;
    }
    
    // Add remaining text after last chord
    cleanLine += line.slice(lastIndex);

    // Build the chord line with proper spacing
    let chordLine = '';
    let chordLineBuilt = '';
    
    if (chordPositions.length > 0) {
      let currentPosition = 0;
      
      chordPositions.forEach((cp, index) => {
        // Add spaces up to the chord position
        while (currentPosition < cp.position) {
          chordLineBuilt += ' ';
          currentPosition++;
        }
        
        // Add the chord
        const chordText = cp.chord;
        chordLineBuilt += chordText;
        currentPosition += chordText.length;
        
        // Add at least one space after chord (unless it's the last chord)
        if (index < chordPositions.length - 1) {
          const nextChordPos = chordPositions[index + 1].position;
          const spacesNeeded = Math.max(1, nextChordPos - currentPosition);
          for (let i = 0; i < spacesNeeded && currentPosition < nextChordPos; i++) {
            chordLineBuilt += ' ';
            currentPosition++;
          }
        }
      });
      
      // Convert plain text chord line to HTML with styling
      chordLine = this.buildStyledChordLine(chordLineBuilt, chordPositions);
    }

    return {
      chordLine: chordLine,
      lyricsLine: this.escapeHtml(cleanLine)
    };
  }

  // Helper to build styled HTML for chord line
  private buildStyledChordLine(plainChordLine: string, chordPositions: { position: number, chord: string }[]): string {
    let html = '';
    let lastPos = 0;
    
    chordPositions.forEach(cp => {
      // Add spaces before chord
      const spacesBefore = plainChordLine.slice(lastPos, cp.position);
      if (spacesBefore) {
        html += spacesBefore.replace(/ /g, '&nbsp;');
      }
      
      // Add styled chord
      html += `<span class="chord text-[#4FE2D2] font-bold bg-[#4FE2D2]/10 px-1 rounded text-sm border border-[#4FE2D2]/30">${this.escapeHtml(cp.chord)}</span>`;
      
      lastPos = cp.position + cp.chord.length;
    });
    
    // Add any remaining spaces
    const remainingSpaces = plainChordLine.slice(lastPos);
    if (remainingSpaces) {
      html += remainingSpaces.replace(/ /g, '&nbsp;');
    }
    
    return html;
  }

  // Helper function to escape HTML
  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Test function for development
  loadTestSong(): void {
    this.song = {
      _id: 'test',
      title: 'Test Song with Chords',
      lyrics: `[G]This is a [C]test song with [D]chords
[Em]You should see the [C]chords displayed [G]above [D]the lyrics
[Am]Each chord is [F]in square brackets [C]like this [G]one

[G]Here's another [D]line with some [Em]more chords [C]
[Am]And this line has [F]multiple [C]chords [G]in a row
[D]Pretty cool, [C]right? [G]

Verse 2:
[G]Now we're [C]getting to the [D]good part
[Em]Where the [C]music really [G]starts [D]
[Am]You can [F]play along [C]easily [G]now`
    };
    this.segments = this.parseLyrics(this.song.lyrics);
    this.formattedLines = this.formatLyricsWithChords(this.song.lyrics);
    console.log('Test segments:', this.segments);
    console.log('Test formatted lines:', this.formattedLines);
  }

  goBack(): void {
    this.router.navigate(['/landing-page']);
  }
}
