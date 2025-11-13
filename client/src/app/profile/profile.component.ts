import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthServiceService } from '../shared/services/auth-service.service';
import { UserStateService, User } from '../shared/services/user-state.service';
import { SongService } from '../shared/services/song.service';
import { Song, SongStatus, SongStatusLabels } from '../shared/models/song';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  isLoading = true;
  userSongs: Song[] = [];
  songsLoading = false;
  
  // Edit song modal state
  showEditModal = false;
  editingSong: Song | null = null;
  editForm = {
    songTitle: '',
    lyrics: ''
  };
  isSaving = false;
  editError: string = '';
  editSuccess: string = '';

  constructor(
    private authService: AuthServiceService,
    private userStateService: UserStateService,
    private songService: SongService,
    public router: Router
  ) {}

  ngOnInit(): void {
    // Check if user is logged in
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/sign-in']);
      return;
    }

    this.user = this.userStateService.getCurrentUser();
    this.isLoading = false;

    if (!this.user) {
      this.router.navigate(['/sign-in']);
      return;
    }

    this.loadUserSongs();
  }

  loadUserSongs(): void {
    this.songsLoading = true;
    this.songService.getUserSongs().subscribe({
      next: (songs: Song[]) => {
        this.userSongs = songs;
        this.songsLoading = false;
      },
      error: (error: any) => {
        console.error('Error loading user songs:', error);
        this.songsLoading = false;
      }
    });
  }

  getPendingSongs(): Song[] {
    return this.userSongs.filter(song => song.status === SongStatus.PENDING);
  }

  getApprovedSongs(): Song[] {
    return this.userSongs.filter(song => song.status === SongStatus.APPROVED);
  }

  getRejectedSongs(): Song[] {
    return this.userSongs.filter(song => song.status === SongStatus.REJECTED);
  }

  getStatusLabel(status: number): string {
    return SongStatusLabels[status as SongStatus] || 'Unknown';
  }

  getStatusClass(status: number): string {
    switch (status) {
      case SongStatus.APPROVED:
        return 'bg-green-100 text-green-800 border-green-200';
      case SongStatus.PENDING:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case SongStatus.REJECTED:
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/sign-in']);
  }

  goBack(): void {
    this.router.navigate(['/landing-page']);
  }

  navigateToSignIn(): void {
    this.router.navigate(['/sign-in']);
  }

  // Open edit modal
  openEditModal(song: Song): void {
    this.editingSong = song;
    this.editForm = {
      songTitle: song.title,
      lyrics: song.lyrics
    };
    this.showEditModal = true;
    this.editError = '';
    this.editSuccess = '';
  }

  // Close edit modal
  closeEditModal(): void {
    if (this.isSaving) {
      return; // Prevent closing while saving
    }
    this.showEditModal = false;
    this.editingSong = null;
    this.editForm = {
      songTitle: '',
      lyrics: ''
    };
    this.editError = '';
    this.editSuccess = '';
  }

  // Save song changes
  saveSongChanges(): void {
    // Validation
    if (!this.editForm.songTitle.trim()) {
      this.editError = 'Song title is required';
      return;
    }
    if (!this.editForm.lyrics.trim()) {
      this.editError = 'Lyrics are required';
      return;
    }

    if (!this.editingSong) {
      return;
    }

    this.isSaving = true;
    this.editError = '';
    this.editSuccess = '';

    const payload = {
      songTitle: this.editForm.songTitle.trim(),
      lyrics: this.editForm.lyrics.trim()
    };

    this.songService.updateSong(this.editingSong._id, payload).subscribe({
      next: (updatedSong: Song) => {
        // Update the song in the local array
        const index = this.userSongs.findIndex(s => s._id === updatedSong._id);
        if (index !== -1) {
          this.userSongs[index] = updatedSong;
        }
        
        this.isSaving = false;
        this.editSuccess = 'Song updated successfully!';
        
        // Close modal after short delay to show success message
        setTimeout(() => {
          this.closeEditModal();
        }, 1500);
      },
      error: (error: any) => {
        console.error('Error updating song:', error);
        this.isSaving = false;
        this.editError = error.error?.message || 'Failed to update song. Please try again.';
      }
    });
  }
}
