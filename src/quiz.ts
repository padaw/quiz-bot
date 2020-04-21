import Sqlstring = require('sqlstring')
import { FILES_PATH } from './index'
import { writeFileSync } from 'fs'
import { resolve } from 'path'
import 'colors'

export class Quiz {
  constructor(
    public category: number | string,
    public subCategory: number | string,
    public level: number | string
  ) { }
}

export class Question {
  static names = ['a', 'b', 'c', 'd', 'e']

  image: string = ''

  constructor(
    public quiz: Quiz,
    public title: string,
    public options: string[],
    public answer: string,
    image?: string,
    imageExt?: string
  ) {
    const msg = 'Added question: '.green + title.dim.italic

    if (image) {
      this.image = Math.random() + '.' + imageExt
      writeFileSync(resolve(FILES_PATH, `./${this.image}`), image, 'base64')
    }

    this.options = options.slice(0, 4).concat('')

    if (answer === 'e') {
      const e = (Math.random() * (3 - 0 + 1)) << 0
      options[e] = options[4]
      this.answer = Question.names[e]
      console.log(msg + "\n--fixed the e problem: answer is set to ".yellow.dim + this.answer.underline)
    } else {
      console.log(msg)
    }
  }

  toSql() {
    return `(${[
      this.quiz.category,
      this.quiz.subCategory,
      this.title,
      ...this.options,
      this.answer,
      this.quiz.level,
      this.image,
      ''
    ].map(v => Sqlstring.escape(v)).join(', ')})`
  }
}