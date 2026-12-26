export const translator = (language) => (arabic, english) => (language() === 1 ? english : arabic)
export function dialogue(holder, name, line, choices, answer) {
  const bubble = document.createElement('section')
  bubble.className = 'bubble'
  for (const [tag, content] of [
    ['strong', name],
    ['p', line],
  ]) {
    const el = document.createElement(tag)
    el.textContent = content
    bubble.append(el)
  }
  const row = document.createElement('div')
  row.className = 'answers'
  choices.forEach((choice, index) => {
    const button = document.createElement('button')
    button.className = 'paint'
    button.textContent = choice
    button.onclick = () => answer(index)
    row.append(button)
  })
  bubble.append(row)
  holder.replaceChildren(bubble)
}
