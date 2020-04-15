import fetch from 'node-fetch'
import { JSDOM } from 'jsdom'
import { Quiz, Question } from '../quiz'
import 'colors'

const BASE_URL = 'https://milyonist.com/tv/milyoner/butun/sorular'

export async function milyonist(line: string, values: string[]) {
  let [_, category, subCategory, level, strStart, strEnd] = line.split(' ')
  const quiz = new Quiz(category, subCategory, level)

  const start = Number(strStart.slice(6))
  const end = Number(strEnd.slice(4))

  for (let i = start; i <= end; i++) {
    const url = `${BASE_URL}?sayfa=${i}`
    const page = await (await fetch(url)).text()

    const regex = new RegExp(/<a href="(.+\/soru\/.+-soru)"[^>]+>/g)
    let match = regex.exec(page)

    while (match) {
      const dom = await (await fetch(match[1])).text()
      const question = parseQuestion(new JSDOM(dom), quiz)

      if (question) values.push(question.toSql())

      match = regex.exec(page)
    }
  }
}

function parseQuestion({ window }: JSDOM, quiz: Quiz) {
  const { document } = window

  const title = document.querySelector('.Question__text.hyphenate').textContent.trim()
  const withSound = document.querySelector('milyonist-player')

  if (withSound) {
    console.log('Skipped question with sound: '.magenta.dim + title.dim.italic)
    return null
  }

  let answer
  const options = []

  const optionEls = document.getElementsByClassName('Multiple__choices')
  for (let i = 0; i < 4; i++) {
    const el = optionEls.item(i)

    if (!answer && el.classList.contains('Multiple__right_answer')) {
      answer = Question.names[i]
    }

    options.push(el.querySelector('.Multiple__text').textContent)
  }

  return new Question(quiz, title, options, answer)
}