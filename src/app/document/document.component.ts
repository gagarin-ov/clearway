import { Component, effect, inject, input, signal } from '@angular/core';
import { DocumentApiService } from '../api/document.api.service';
import { catchError, EMPTY, Subject, takeUntil } from 'rxjs';
import { IComment, IDocument, IPage } from '../models/document.models';
import { ReactiveFormsModule} from '@angular/forms';
import { PercentPipe } from '@angular/common';
import { CommentComponent } from '../comment/comment.component';
import { DraggableWithinDirective } from '../directives/draggable-within.directive';

const DEFAULT_COMMENT_WIDTH = 20;
const DEFAULT_COMMENT_HEIGHT = 5;
const SCALE_STEP = .05;
const MIN_SCALE = .15;
const MAX_SCALE = 2;

@Component({
  selector: 'document',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    PercentPipe,
    CommentComponent,
    DraggableWithinDirective
  ],
  templateUrl: './document.component.html',
  styleUrl: './document.component.scss'
})
export class DocumentComponent {
  private documentApiService = inject(DocumentApiService);
  private destroy$ = new Subject<void>();
  currentScale = signal<number>(1);
  documentId = input<number>();
  error = signal<string>('');
  document = signal<IDocument | null>(null);
  comments = signal<IComment[]>([]);
  
  private documentIdEffect = effect(() => {
    const id = this.documentId();
    if (id) {
      this.loadDocument(id);
    } else {
      this.document.set(null);
      this.error.set('');
    }
  }, { allowSignalWrites: true });

  private loadDocument(id: number) {
    this.documentApiService.getDocument().pipe(
      catchError(err => {
        this.error.set(err.message);
        return EMPTY;
      }),
      takeUntil(this.destroy$),
    ).subscribe(response => {
      this.document.set(response);
    })
  }

  addScale(){
    const newScale = this.currentScale() + SCALE_STEP;
    if(newScale > MAX_SCALE) return;
    this.currentScale.set(newScale);
  }

  suspScale(){
    const newScale = this.currentScale() - SCALE_STEP;
    if(newScale < MIN_SCALE) return;
    this.currentScale.set(newScale);
  }

  save(){
    console.log({
      ...this.document(),
      comments: this.comments().filter(x => x.text)
    })
  }

  onDrag(e: any, comment: IComment) {
    this.comments.update(comments => 
    comments.map((x) => (x.id === comment.id ? {
      ...comment,
      x: e.newX / e.parentRect.width * 100,
      y: e.newY / e.parentRect.height * 100
    } : x)))
  }

  /**
   * Принимает корректировки к аннотации
   */
  onChangeComment(comment: IComment) {
    this.comments.update(comments => 
      comments.map((x) => (x.id === comment.id ? comment : x))
    )
  }

  /**
   * Добавляет новый комментарий
   */
  addComment(e: MouseEvent, page: IPage) {
    
    const rect = (e.target as HTMLElement).getBoundingClientRect();

    this.comments.update(comments => [...comments,{
      id: crypto.randomUUID(),
      text: '',
      x: e.offsetX / rect.width * 100,
      y: e.offsetY / rect.height * 100,
      page: page.number,
      width: DEFAULT_COMMENT_WIDTH,
      height: DEFAULT_COMMENT_HEIGHT
    }]);
  }

  /**
   * Удаление аннотации
   */
  deleteComment(comment: IComment) {
    this.comments.update(comments => comments.filter(x => x !== comment));
  }
 
}
