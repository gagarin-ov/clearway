import { Component, effect, ElementRef, inject, model, output, signal, ViewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { IResizeObserverDirectiveOnResize, ResizeObserverDirective } from '../directives/resize-observer.directive';
import { IComment } from '../models/document.models';

@Component({
  selector: 'comment',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    ResizeObserverDirective,
  ],
  templateUrl: './comment.component.html',
  styleUrl: './comment.component.scss'
})
export class CommentComponent {
  item = model.required<IComment>();
  commentTextCtrl = new FormControl<string>('', { nonNullable: true });
  isEditMode = signal<boolean>(false);
  onDelete = output<IComment>();
  onChange = output<IComment>();

  @ViewChild('textArea') textArea?: ElementRef;

  private elementRef: ElementRef = inject(ElementRef);

  constructor() {
    effect(() => {
      this.commentTextCtrl.setValue(this.item().text);
      if(!this.item().text) this.setEditMode(null);
    }, { allowSignalWrites: true });
  }

  /**
   * Переход в режим редактирования и установка фокуса на textarea
   */
  setEditMode(event: MouseEvent | null){
    event?.stopPropagation();
    this.isEditMode.set(true);
    setTimeout(() => this.textArea?.nativeElement?.focus(), 0);
  }

  /**
   * Выход из режима редактирования с сохранением текста
   */
  saveText() {
    this.onChange.emit({
      ...this.item(),
      text: this.commentTextCtrl.value
    });
    this.isEditMode.set(false);
  }

  /**
   * Событие изменения размера textarea, изменяем размер аннотации
   */
  onResized(event: IResizeObserverDirectiveOnResize ) {

    const resizeRect = event.element.getBoundingClientRect();
    const parentRect = this.elementRef.nativeElement.parentElement?.getBoundingClientRect();

    // TODO: заменить +6 (компенсация бордюра) на getComputedStyle

    this.onChange.emit({
      ...this.item(),
      width: (resizeRect.width + 6) / parentRect.width * 100,
      height: (resizeRect.height + 6) / parentRect.height * 100,
      text: this.commentTextCtrl.value
    });
  }

  delete(){
    this.onDelete.emit(this.item())
  }
}
