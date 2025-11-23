import Parser from "tree-sitter"
import type { Language } from "tree-sitter"
import Go from "tree-sitter-go"

const parser = new Parser()
parser.setLanguage(Go as Language)

const code = `
package main

import (
  "fmt"
  "github.com/xxx/xxx"
)

const (
  GetUsers = "admin/users"
  GetUser = "admin/user/:id"
)

`

/**
 * const_declaration -> const_spec ->
 * {
 *  identifier -> 变量名
 *  expression_list -> interpreted_string_literal
 * }
 */

const input = "admin/users"

const query = new Parser.Query(
  Go as Language,
  `
  (const_spec
    (identifier) @name
    (expression_list (interpreted_string_literal
      (interpreted_string_literal_content) @value
    ))
  )
  `
)

// console.log(tree.rootNode.child(2)?.child(2)?.child(2)?.child(0)?.children)

const tree = parser.parse(code)

const matches = query.matches(tree.rootNode)

matches.forEach(match => {
  const name = match.captures.find(capture => capture.name === "name")?.node
    .text
  const value = match.captures.find(capture => capture.name === "value")?.node
    .text
  if (value === input) {
    console.log(`Constant ${name} is equal to ${input}`)
  }
})
