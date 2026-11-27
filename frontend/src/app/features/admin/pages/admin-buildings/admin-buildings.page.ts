import { Component, inject, signal, WritableSignal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BuildingService } from '../../../ticketing/services/building.service';
import { BuildingRequest } from '../../../ticketing/dtos/building.dto';
import { BuildingModel } from '../../../ticketing/models/building.model';
import { Page } from '../../../../core/page.model';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-admin-buildings',
  styleUrl: '../admin-shared.css',
  templateUrl: './admin-buildings.page.html',
})
export class AdminBuildingsPage implements OnInit {
  private readonly buildingService: BuildingService = inject(BuildingService);

  protected readonly buildings: WritableSignal<BuildingModel[]> = signal<BuildingModel[]>([]);
  protected readonly isEditing: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly editingId: WritableSignal<string | null> = signal<string | null>(null);
  protected readonly errorMessage: WritableSignal<string> = signal<string>('');

  protected buildingName: string = '';
  protected city: string = '';
  protected address: string = '';

  public ngOnInit(): void {
    this.loadBuildings();
  }

  public loadBuildings(): void {
    this.buildingService.getBuildings().subscribe({
      next: (page: Page<BuildingModel>): void => this.buildings.set(page.content),
      error: (err: any): void => console.error('Failed to load buildings:', err)
    });
  }

  public onSubmit(): void {
    if (!this.buildingName.trim() || !this.city.trim() || !this.address.trim()) {
      this.errorMessage.set('Please fill in all required building fields.');
      return;
    }

    const request: BuildingRequest = {
      name: this.buildingName.trim(),
      city: this.city.trim(),
      address: this.address.trim()
    };

    if (this.isEditing() && this.editingId()) {
      this.buildingService.updateBuilding(this.editingId()!, request).subscribe({
        next: () => {
          this.resetForm();
          this.loadBuildings();
        },
        error: (err: any) => this.errorMessage.set(err.error?.message || 'Failed to update building')
      });
    } else {
      this.buildingService.createBuilding(request).subscribe({
        next: () => {
          this.resetForm();
          this.loadBuildings();
        },
        error: (err: any) => this.errorMessage.set(err.error?.message || 'Failed to create building')
      });
    }
  }

  public editBuilding(building: BuildingModel): void {
    this.isEditing.set(true);
    this.editingId.set(building.id);
    this.buildingName = building.name;
    this.city = building.city;
    this.address = building.address;
    this.errorMessage.set('');
  }

  public deleteBuilding(id: string): void {
    if (confirm('Are you sure you want to delete this building?')) {
      this.buildingService.softDeleteBuilding(id).subscribe({
        next: () => this.loadBuildings(),
        error: (err) => console.error('Failed to delete building:', err)
      });
    }
  }

  public resetForm(): void {
    this.isEditing.set(false);
    this.editingId.set(null);
    this.buildingName = '';
    this.city = '';
    this.address = '';
    this.errorMessage.set('');
  }
}
