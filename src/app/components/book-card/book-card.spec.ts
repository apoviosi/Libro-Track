/**
 * Name: Aquino, Edrel P.
 * Date: November 25, 2026
 * Title: Reusable book card component tests
 * Updated by: Deelan Glear R. David (2026-11-28)
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { Book } from '../../models/book.model';
import { dateInputFromToday } from '../../utils/due-date';
import { BookCardComponent } from './book-card';

const NOW = new Date(2026, 10, 28, 12, 0, 0);

const borrowedBook: Book = {
  _id: 'book-1',
  title: 'Clean Code',
  author: 'Robert C. Martin',
  isbn: '9780132350884',
  status: 'borrowed',
  borrower: 'Jane Doe',
  dueDate: dateInputFromToday(3),
};

const availableBook: Book = {
  _id: 'book-2',
  title: 'The Pragmatic Programmer',
  author: 'Andrew Hunt',
  isbn: '9780201616224',
  status: 'available',
  borrower: '',
  dueDate: null,
};

describe('BookCardComponent', () => {
  let fixture: ComponentFixture<BookCardComponent>;
  let component: BookCardComponent;

  const render = (book: Book, busy = false): HTMLElement => {
    fixture.componentRef.setInput('book', book);
    fixture.componentRef.setInput('busy', busy);
    fixture.detectChanges();

    return fixture.nativeElement as HTMLElement;
  };

  beforeEach(async () => {
    vi.setSystemTime(NOW);

    await TestBed.configureTestingModule({
      imports: [BookCardComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(BookCardComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the book details and a labelled status badge', () => {
    const element = render(borrowedBook);
    const badge = element.querySelector('.status-badge');

    expect(element.querySelector('.book-title')?.textContent).toContain('Clean Code');
    expect(element.querySelector('.book-author')?.textContent).toContain('Robert C. Martin');
    expect(badge?.textContent).toContain('Borrowed');
    expect(badge?.classList.contains('status-borrowed')).toBe(true);
  });

  it('does not mark a book due today as overdue', () => {
    const element = render({ ...borrowedBook, dueDate: dateInputFromToday(0) });
    const badge = element.querySelector('.status-badge');

    expect(badge?.textContent?.trim()).toBe('Borrowed');
    expect(badge?.classList.contains('status-borrowed')).toBe(true);
    expect(badge?.classList.contains('status-overdue')).toBe(false);
    expect(element.querySelector('.overdue-note')).toBeNull();
    expect(element.querySelector('.due-overdue')).toBeNull();
  });

  it('renders a borrowed book past its due date as overdue with the exact day count', () => {
    const element = render({ ...borrowedBook, dueDate: dateInputFromToday(-4) });
    const badge = element.querySelector('.status-badge');
    const note = element.querySelector('.overdue-note');

    expect(badge?.textContent?.trim()).toBe('Overdue');
    expect(badge?.classList.contains('status-overdue')).toBe(true);
    expect(badge?.classList.contains('status-borrowed')).toBe(false);
    expect(note?.textContent?.trim()).toBe('4 days overdue');
    expect(element.querySelector('.due-overdue')).not.toBeNull();
  });

  it('renders an explicitly overdue book without a past due date without inventing a day count', () => {
    const element = render({ ...borrowedBook, status: 'overdue', dueDate: null });
    const badge = element.querySelector('.status-badge');
    const note = element.querySelector('.overdue-note');

    expect(badge?.textContent?.trim()).toBe('Overdue');
    expect(badge?.classList.contains('status-overdue')).toBe(true);
    expect(note?.textContent?.trim()).toBe('Overdue');
    expect(note?.textContent).not.toContain('1 day overdue');
  });

  it('drives the badge accent with style and class bindings per status', () => {
    const borrowedBadge = render(borrowedBook).querySelector<HTMLElement>('.status-badge');

    expect(borrowedBadge?.style.color).toContain('var(--ctp-peach)');
    expect(borrowedBadge?.style.borderColor).toContain('var(--ctp-peach)');

    fixture.componentRef.setInput('book', { ...borrowedBook, status: 'overdue', dueDate: null });
    fixture.detectChanges();

    const overdueBadge = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      '.status-badge',
    );

    expect(overdueBadge?.classList.contains('status-overdue')).toBe(true);
    expect(overdueBadge?.classList.contains('status-borrowed')).toBe(false);
    expect(overdueBadge?.style.color).toContain('var(--ctp-red)');
  });

  it('emits returnRequested with the book when Return is pressed', () => {
    const emitted: Book[] = [];
    component.returnRequested.subscribe((book: Book) => emitted.push(book));

    const element = render(borrowedBook);
    element.querySelector<HTMLButtonElement>('.btn-return')?.click();

    expect(emitted).toEqual([borrowedBook]);
  });

  it('emits deleteRequested with the book when Delete is pressed', () => {
    const emitted: Book[] = [];
    component.deleteRequested.subscribe((book: Book) => emitted.push(book));

    const element = render(availableBook);
    const deleteButton = Array.from(
      element.querySelectorAll<HTMLButtonElement>('.book-actions .btn'),
    ).find((button) => button.textContent?.trim() === 'Delete');

    deleteButton?.click();

    expect(emitted).toEqual([availableBook]);
  });

  it('blocks action output while the card is busy', () => {
    const returned: Book[] = [];
    const deleted: Book[] = [];
    component.returnRequested.subscribe((book: Book) => returned.push(book));
    component.deleteRequested.subscribe((book: Book) => deleted.push(book));

    const element = render(borrowedBook, true);
    element.querySelector<HTMLButtonElement>('.btn-return')?.click();
    Array.from(element.querySelectorAll<HTMLButtonElement>('.book-actions .btn'))
      .find((button) => button.textContent?.trim() === 'Delete')
      ?.click();

    expect(returned).toEqual([]);
    expect(deleted).toEqual([]);
  });
});
