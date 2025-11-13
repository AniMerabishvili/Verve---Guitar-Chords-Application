import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SongService } from '../shared/services/song.service';
import { Router } from '@angular/router';
import { Song } from '../shared/models/song';

@Component({
  selector: 'app-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.scss']
})
export class LandingPageComponent {
  songs: Song[] = [];
  filteredSongs: Song[] = [];
  
  // Filter properties
  searchTitle: string = '';
  selectedGenre: string = '';
  selectedDifficulty: string = '';

  constructor ( private router: Router, private http: HttpClient, private songService: SongService ) {};

  ngOnInit(): void {
    this.loadSongTitles();
  }

  loadSongTitles(): void {
    this.songService.getSong().subscribe((songs: Song[]) => {
      this.songs = songs;
      this.filteredSongs = songs; // Initialize filtered songs
    });
  }  
  
  applyFilters(): void {
    this.filteredSongs = this.songs.filter(song => {
      // Search by title (case-insensitive)
      const matchesTitle = this.searchTitle.trim() === '' || 
        song.title.toLowerCase().includes(this.searchTitle.toLowerCase());
      
      // Filter by genre (when genre field is added to the model)
      // For now, this will match all songs since genre doesn't exist yet
      const matchesGenre = this.selectedGenre === '' || 
        (song as any).genre === this.selectedGenre;
      
      // Filter by difficulty (when difficulty field is added to the model)
      // For now, this will match all songs since difficulty doesn't exist yet
      const matchesDifficulty = this.selectedDifficulty === '' || 
        (song as any).difficulty === this.selectedDifficulty;
      
      return matchesTitle && matchesGenre && matchesDifficulty;
    });
  }

  clearFilters(): void {
    this.searchTitle = '';
    this.selectedGenre = '';
    this.selectedDifficulty = '';
    this.filteredSongs = this.songs; // Reset to all songs
  }

  hostUpload() {
    this.router.navigate(['./upload-song']);
  }

  navigateToSong(songId: string): void {
    this.router.navigate(['song-lyrics', songId]);
  }

  // TrackBy function for better performance
  trackBySongId(index: number, song: Song): string {
    return song._id;
  }
}