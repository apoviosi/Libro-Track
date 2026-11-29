/*
 * Name: Aquino, Edrel P.
 * Date: November 25, 2026
 * Assignment: CSAPPD1 Final Project - LibroTrack
 * Updated by: Deelan Glear R. David (2026-11-28)
 */

import { DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Book, BookStatus } from '../../models/book.model';
import { getDaysOverdue, getEffectiveStatus } from '../../utils/book-status';

const STATUS_LABELS: Record<BookStatus, string> = {
  available: 'Available',
  borrowed: 'Borrowed',
  overdue: 'Overdue',
};

const STATUS_ACCENTS: Record<BookStatus, string> = {
  available: 'var(--ctp-green)',
  borrowed: 'var(--ctp-peach)',
  overdue: 'var(--ctp-red)',
};

/**
 * Reusable catalog card. It renders one book and emits the circulation
 * intents; the parent screen owns the BookService calls so the card stays
 * presentational and reusable.
 */
@Component({
  selector: 'app-book-card',
  imports: [DatePipe, RouterLink],
  templateUrl: './book-card.html',
  styleUrl: './book-card.css',
})
export class BookCardComponent {
  readonly book = input.required<Book>();
  readonly busy = input(false);

  readonly returnRequested = output<Book>();
  readonly deleteRequested = output<Book>();

  protected readonly effectiveStatus = computed<BookStatus>(() => getEffectiveStatus(this.book()));
  protected readonly statusLabel = computed(() => STATUS_LABELS[this.effectiveStatus()]);
  protected readonly statusAccent = computed(() => STATUS_ACCENTS[this.effectiveStatus()]);
  protected readonly statusTint = computed(
    () => `color-mix(in srgb, ${this.statusAccent()} 14%, transparent)`,
  );
  protected readonly overdueLabel = computed(() => {
    const days = getDaysOverdue(this.book().dueDate);

    return days > 0 ? `${days} ${days === 1 ? 'day' : 'days'} overdue` : 'Overdue';
  });

  protected onReturn(): void {
    if (!this.busy()) {
      this.returnRequested.emit(this.book());
    }
  }

  protected onDelete(): void {
    if (!this.busy()) {
      this.deleteRequested.emit(this.book());
    }
  }
}
