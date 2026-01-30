/**
 * Модели для сущности Документ
 */

/**
 * Документ
 */
export interface IDocument {
  name: string;
  pages: IPage[];
}

/**
 * Страница документа
 */
export interface IPage {
  number: number;
  imageUrl: string;
}

/**
 * Аннотация
 */
export interface IComment {
  id: string;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  page: number;
}