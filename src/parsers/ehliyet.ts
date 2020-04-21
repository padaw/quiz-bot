import { Quiz, Question } from '../quiz'
import { JSDOM } from 'jsdom'
import fetch from 'node-fetch'
import { decode } from 'iconv-lite'
import 'colors'

const BASE_URL = 'https://ehliyetsinavihazirlik.com'

export async function ehliyet(line: string, values: string[]) {
  const [category, subCategory, level, levelLimit, levelSize] = line.split(' ').slice(1).map(v => Number(v))
  const quiz = new Quiz(category, subCategory, level)

  let count = 0, activeSubcat = subCategory, activeLevel = level

  const index = await (await fetch(BASE_URL)).text()

  const parsePage = async (page: string, url: string) => {
    const match = page.match(/<form.+id="sq_form_([0-9]+)" class="sq_quiz">/)
    if (!match) return

    const body = `quiz_id=${match[1]}&simplequiz_post=true`

    page = await (await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body
    })).text()

    const { document } = (new JSDOM(page)).window
    const questions = document.querySelectorAll('.simplequiz_question_result')

    for await (const el of Array.from(questions)) {
      const question = await parseQuestion(el, quiz)

      if (question) {
        if (++count > levelSize) {
          activeLevel++
          count = 0
        }

        if (activeLevel > levelLimit) {
          activeSubcat++
          activeLevel = 1
        }

        values.push(question.toSql())
      }
    }
  }

  const regex = new RegExp(/<li><span style="color: #3366ff;"><a href="([^"]+)">.+<\/a><\/span><\/li>/g)
  let match = regex.exec(index)

  while (match) {
    const collection = await (await fetch(BASE_URL + match[1])).text()
    const linkRegex = new RegExp(/<td><a href="(\/index\.php\/.+\.html)">.+<\/a><\/td>/g)

    let linkMatch = linkRegex.exec(collection)

    while (linkMatch) {
      const page = await (await fetch(BASE_URL + linkMatch[1])).text()
      await parsePage(page, BASE_URL + linkMatch[1])

      linkMatch = linkRegex.exec(collection)
    }

    await parsePage(collection, BASE_URL + match[1])

    match = regex.exec(index)
  }
}

async function parseQuestion(el: Element, quiz: Quiz) {
  const p = Array.from(el.querySelectorAll('.simplequiz_question_result > p'))
  const questionEls = p.slice(0, p.length - 4)
  const optionEls = p.slice(p.length - 4)

  let title = '', image, imageExt

  p[0].querySelector('span.simplequiz_question_count').remove()

  for (const el of questionEls) {
    const img = el.querySelector('img')
    if (img) {
      image = decode(await (await fetch(img.src)).buffer(), 'base64')
      imageExt = img.src.split('.').slice(-1)[0]

      img.remove()
    }

    el.innerHTML = el.innerHTML.replace(/<br>/g, '\n')

    title += el.textContent
  }

  let answer
  const options = []

  for (const index in optionEls) {
    const el = optionEls[index]
    const match = el.innerHTML.match(/<img.+alt="(O|Y)">[A-D]\)\s+(.+)/)

    if (!match) {
      console.log('Skipped question with image options: '.magenta.dim + title.dim.italic)
      return null
    }

    if (match[1] === 'Y') {
      answer = Question.names[index]
    }

    options.push(match[2].trim())
  }

  return new Question(quiz, title.trim(), options, answer, image, imageExt)
}