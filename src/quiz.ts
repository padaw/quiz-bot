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
    this.options = options.slice(0, 4).concat('')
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
      const e = (Math.random() * (3 - 0 + 1)) << 0
      options[e] = options[4]
      answer = this.names[e]
      console.log(`--fixed the e problem: answer is set to ${answer}`)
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