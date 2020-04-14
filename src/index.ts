import { readFileSync, writeFileSync } from 'fs'
import path = require('path')
import fetch from 'node-fetch'
import { decode } from 'iconv-lite'
import { JSDOM } from 'jsdom'
import { Quiz, Question } from './quiz'

const input = path.resolve(__dirname, '../input.txt')
const output = path.resolve(__dirname, '../output.sql')

const quizList = readFileSync(input, 'utf8').split("\n")

const sql = `INSERT INTO question (category, subcategory, question, optiona, optionb, optionc, optiond, optione, answer, level, image, note) VALUES `
const values = [];

(async () => {
  await Promise.all(quizList.map(async (line) => {
    try {
      const [category, subCategory, level, url] = line.split(' ')
      const quiz = new Quiz(category, subCategory, level)
      console.log(`Line will be processed (${line})`)

      const data = await (await fetch(url)).text()

      const regex = new RegExp(/<a onclick="\$\('#soru_.+\)\.load\('(.+secenek=1)'\);">/g)
      let match = regex.exec(data)

      while (match) {
        const dom = decode(await (await fetch(match[1])).buffer(), 'windows1254')
        const question = Question.parse(new JSDOM(dom), quiz)

        if (question) values.push(question.toSql())

        match = regex.exec(data)
      }
    } catch (e) {
      console.log(`Failed to process a line (${line})`)
    }
  }))

  writeFileSync(output, sql.concat(values.join(",\n")))

  console.log(``)
  console.log(`Added ${values.length} questions in total.`)
  console.log(`Output can be found at ${output}`)
})()