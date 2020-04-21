import { readFileSync, writeFileSync, unlinkSync } from 'fs'
import { emptyDirSync } from 'fs-extra'
import { resolve } from 'path'
import { akademi } from './parsers/akademi'
import { milyonist } from './parsers/milyonist'
import { ehliyet } from './parsers/ehliyet'
import 'colors'

export const FILES_PATH = resolve(__dirname, '../files')

try { emptyDirSync(FILES_PATH) } catch { }

const input = resolve(__dirname, '../input.txt')
const output = resolve(__dirname, '../output.sql')

const lines = readFileSync(input, 'utf8').split("\n")

const sql = `INSERT INTO question (category, subcategory, question, optiona, optionb, optionc, optiond, optione, answer, level, image, note) VALUES `
const values = [];

(async () => {
  await Promise.all(lines.map(async (line) => {
    try {
      console.log('Will process line: '.blue.bold + line)

      if (line.startsWith('#milyonist')) {
        await milyonist(line, values)
      } else if (line.startsWith('#ehliyet')) {
        await ehliyet(line, values)
      } else {
        await akademi(line, values)
      }
    } catch (e) {
      console.log('Failed to process line: '.red.bold + line)
    }
  }))

  if (values.length) {
    writeFileSync(output, sql.concat(values.join(",\n")))
  }

  console.log(`\nAdded ${String(values.length).bold} questions in total.`)
  console.log(`Output can be found at ${output.yellow.bold}`)
})()