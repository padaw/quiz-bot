import { JSDOM } from 'jsdom'
const Sqlstring = require('sqlstring')

export class Quiz {
  constructor(
    public category: string,
    public subCategory: string,
    public level: string
  ) { }
}

export class Question {
  static names = ['a', 'b', 'c', 'd', 'e']

  private constructor(
    public quiz: Quiz,
    public title: string,
    public options: string[],
    public answer: string
  ) {
    if (options.length === 4) options.push('')
  }

  static parse({ window }: JSDOM, quiz: Quiz) {
    const { document } = window

    const title = document.querySelector('.soru_koku').textContent.trim()

    if (!title) {
      console.log('Failed to retrieve a question')
      return null
    }

    const options = []
    let answer

    document.querySelectorAll('.test_secenek2 a').forEach((v, k) => {
      const value = v.innerHTML
        .replace(/<img.+>|<b>.*<\/b>|&nbsp;/g, '')
        .trim()

      if (!answer && v.innerHTML.match(/<img src=".+dogru.png".+>/)) {
        answer = this.names[k]
      }

      options.push(value)
    })

    if (answer === 'e') {
      console.log(`Skipped question with answer 'E'`)
      return null
    }

    console.log(`Added question (${title})`)

    return new Question(quiz, title, options, answer)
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