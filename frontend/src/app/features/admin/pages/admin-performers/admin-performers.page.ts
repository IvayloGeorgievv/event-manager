import { Component, inject, signal, WritableSignal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PerformerService } from '../../../events/services/performer.service';
import { PerformerRequest } from '../../../events/dtos/performer.dto';
import { Performer } from '../../../events/models/performer.model';
import { Page } from '../../../../core/page.model';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-admin-performers',
  styleUrl: '../admin-shared.css',
  templateUrl: './admin-performers.page.html',
})
export class AdminPerformersPage implements OnInit {
  private readonly performerService: PerformerService = inject(PerformerService);

  protected readonly performers: WritableSignal<Performer[]> = signal<Performer[]>([]);
  protected readonly isEditing: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly editingId: WritableSignal<string | null> = signal<string | null>(null);
  protected readonly errorMessage: WritableSignal<string> = signal<string>('');

  protected performerName: string = '';

  public ngOnInit(): void {
    this.loadPerformers();
  }

  public loadPerformers(): void {
    this.performerService.getPerformers().subscribe({
      next: (page: Page<Performer>): void => this.performers.set(page.content),
      error: (err: any): void => console.error('Failed to load performers:', err)
    });
  }

  public onSubmit(): void {
    if (!this.performerName.trim()) {
      return;
    }

    const request: PerformerRequest = { name: this.performerName.trim() };

    if (this.isEditing() && this.editingId()) {
      this.performerService.updatePerformer(this.editingId()!, request).subscribe({
        next: () => {
          this.resetForm();
          this.loadPerformers();
        },
        error: (err: any) => this.errorMessage.set(err.error?.message || 'Failed to update performer')
      });
    } else {
      this.performerService.createPerformer(request).subscribe({
        next: () => {
          this.resetForm();
          this.loadPerformers();
        },
        error: (err: any) => this.errorMessage.set(err.error?.message || 'Failed to create performer')
      });
    }
  }

  public editPerformer(performer: Performer): void {
    this.isEditing.set(true);
    this.editingId.set(performer.id);
    this.performerName = performer.name;
  }

  public deletePerformer(id: string): void {
    if (confirm('Are you sure you want to delete this performer?')) {
      this.performerService.softDeletePerformer(id).subscribe({
        next: () => this.loadPerformers(),
        error: (err) => console.error('Failed to delete performer:', err)
      });
    }
  }

  public resetForm(): void {
    this.isEditing.set(false);
    this.editingId.set(null);
    this.performerName = '';
    this.errorMessage.set('');
  }
}

