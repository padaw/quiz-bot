import { Quiz, Question } from '../quiz'
import { decode } from 'iconv-lite'
import { JSDOM } from 'jsdom'
import fetch from 'node-fetch'
import 'colors'

export async function akademi(line: string, values: string[]) {
  const [category, subCategory, level, url] = line.split(' ')
  const quiz = new Quiz(category, subCategory, level)

  const page = await (await fetch(url)).text()

  const regex = new RegExp(/<a onclick="\$\('#soru_.+\)\.load\('(.+secenek=1)'\);">/g)
  let match = regex.exec(page)

  while (match) {
    const dom = decode(await (await fetch(match[1])).buffer(), 'windows1254')
    const question = parseQuestion(new JSDOM(dom), quiz)

    if (question) values.push(question.toSql())

    match = regex.exec(page)
  }
}

function parseQuestion({ window }: JSDOM, quiz: Quiz) {
  const { document } = window
  const title = document.querySelector('.soru_koku').textContent.trim()
  const img = document.querySelector('.soru_koku img')

  if (img || !title) {
    console.log('Skipped a question with image or empty title'.magenta.dim)
    return null
  }

  const options = []
  let answer

  document.querySelectorAll('.test_secenek2 a').forEach((v, k) => {
    const value = v.innerHTML
      .replace(/<img.+>|<b>.*<\/b>|&nbsp;/g, '')
      .trim()

    if (!answer && v.innerHTML.match(/<img src=".+dogru.png".+>/)) {
      answer = Question.names[k]
    }

    options.push(value)
  })

  return new Question(quiz, title, options, answer)
}