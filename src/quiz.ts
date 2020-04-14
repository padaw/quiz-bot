const Sqlstring = require('sqlstring')
import 'colors'

export class Quiz {
  constructor(
    public category: string,
    public subCategory: string,
    public level: string
  ) { }
}

export class Question {
  static names = ['a', 'b', 'c', 'd', 'e']

  constructor(
    public quiz: Quiz,
    public title: string,
    public options: string[],
    public answer: string
  ) {
    this.options = options.slice(0, 4).concat('')

    if (answer === 'e') {
      const e = (Math.random() * (3 - 0 + 1)) << 0
      options[e] = options[4]
      this.answer = Question.names[e]
      console.log(`--fixed the e problem: answer is set to ${this.answer.underline.white}`.yellow.dim)
    }

    console.log(`Added question (${title.dim.italic.white})`.green)
  }

  toSql() {
    return `(${[
      this.quiz.category,
      this.quiz.subCategory,
      this.title,
      ...this.options,
      this.answer,
      this.quiz.level,
      '',
      ''
    ].map(v => Sqlstring.escape(v)).join(', ')})`
  }
}