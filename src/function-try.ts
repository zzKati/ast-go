import Parser from "tree-sitter"
import type { Language } from "tree-sitter"
import Go from "tree-sitter-go"

const parser = new Parser()
parser.setLanguage(Go as Language)

const code = `
package main

import "fmt"

func add(a int, b int) int {
	return a + b
}

func main() {
	fmt.Println(add(1, 2))
}
`

const query = new Parser.Query(
  Go as Language,
  `
  (function_declaration
    name: (identifier) @name
    parameters: (parameter_list) @parameters
  )
  `
)

const paramQuery = new Parser.Query(
  Go as Language,
  `
    (parameter_declaration) @parameter
    `
)

const tree = parser.parse(code)

const matches = query.matches(tree.rootNode)

matches.forEach(match => {
  // console.log(match)

  const capture = match.captures

  const name = capture.find(capture => capture.name === "name")
  const parameters = capture.find(capture => capture.name === "parameters")
  const paramMatches = paramQuery.matches(parameters!.node)

  if (!paramMatches.length) {
    console.log(`function ${name?.node.text} without parameters`)
    return
  }

  const params = paramMatches
    .map(paramMatch => {
      return paramMatch.captures[0].node.text
    })
    .join(",")

  console.log(`function ${name?.node.text} with parameters: ${params}`)
})
