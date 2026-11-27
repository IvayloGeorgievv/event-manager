import { Component, inject, signal, WritableSignal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VenueService } from '../../../ticketing/services/venue.service';
import { VenueRequest } from '../../../ticketing/dtos/venue.dto';
import { BuildingService } from '../../../ticketing/services/building.service';
import { Venue } from '../../../ticketing/models/venue.model';
import { BuildingModel } from '../../../ticketing/models/building.model';
import { Page } from '../../../../core/page.model';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-admin-venues',
  styleUrl: '../admin-shared.css',
  templateUrl: './admin-venues.page.html',
})
export class AdminVenuesPage implements OnInit {
  private readonly venueService: VenueService = inject(VenueService);
  private readonly buildingService: BuildingService = inject(BuildingService);

  protected readonly venues: WritableSignal<Venue[]> = signal<Venue[]>([]);
  protected readonly buildings: WritableSignal<BuildingModel[]> = signal<BuildingModel[]>([]);
  protected readonly isEditing: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly editingId: WritableSignal<string | null> = signal<string | null>(null);
  protected readonly errorMessage: WritableSignal<string> = signal<string>('');

  protected venueName: string = '';
  protected capacity: number = 170;
  protected buildingId: string = '';

  public ngOnInit(): void {
    this.loadVenues();
    this.loadBuildings();
  }

  public loadVenues(): void {
    this.venueService.getVenues().subscribe({
      next: (page: Page<Venue>): void => this.venues.set(page.content),
      error: (err: any): void => console.error('Failed to load venues:', err)
    });
  }

  public loadBuildings(): void {
    this.buildingService.getBuildings().subscribe({
      next: (page: Page<BuildingModel>): void => {
        this.buildings.set(page.content);
        if (page.content.length > 0 && !this.buildingId) {
          this.buildingId = page.content[0].id;
        }
      },
      error: (err: any): void => console.error('Failed to load buildings for dropdown:', err)
    });
  }

  public onSubmit(): void {
    if (!this.venueName.trim() || !this.buildingId || this.capacity <= 0) {
      this.errorMessage.set('Please provide a valid venue name, capacity, and select a building.');
      return;
    }

    const request: VenueRequest = {
      name: this.venueName.trim(),
      capacity: Number(this.capacity),
      buildingId: this.buildingId
    };

    if (this.isEditing() && this.editingId()) {
      this.venueService.updateVenue(this.editingId()!, request).subscribe({
        next: () => {
          this.resetForm();
          this.loadVenues();
        },
        error: (err: any) => this.errorMessage.set(err.error?.message || 'Failed to update venue')
      });
    } else {
      this.venueService.createVenue(request).subscribe({
        next: () => {
          this.resetForm();
          this.loadVenues();
        },
        error: (err: any) => this.errorMessage.set(err.error?.message || 'Failed to create venue')
      });
    }
  }

  public editVenue(venue: Venue): void {
    this.isEditing.set(true);
    this.editingId.set(venue.id);
    this.venueName = venue.name;
    this.capacity = venue.capacity;
    this.buildingId = venue.buildingId;
    this.errorMessage.set('');
  }

  public deleteVenue(id: string): void {
    if (confirm('Are you sure you want to delete this venue?')) {
      this.venueService.softDeleteVenue(id).subscribe({
        next: () => this.loadVenues(),
        error: (err) => console.error('Failed to delete venue:', err)
      });
    }
  }

  public resetForm(): void {
    this.isEditing.set(false);
    this.editingId.set(null);
    this.venueName = '';
    this.capacity = 170;
    if (this.buildings().length > 0) {
      this.buildingId = this.buildings()[0].id;
    }
    this.errorMessage.set('');
  }
}
