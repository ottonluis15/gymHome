(() => {
  'use strict'

  // Excel stores hyperlinks separately from their visible labels.
  const headers = ['exercise', 'difficulty level', 'target muscle group', 'primary equipment', 'body region',
    'short youtube demonstration', 'in-depth youtube explanation']
  const children = (node, tag) => Array.from(node.getElementsByTagNameNS('*', tag))
  const strings = node => children(node, 't').map(t => t.textContent).join('')
  async function workbook(file) {
    if (file.size > 32000000) throw new Error('O arquivo excede 32 MB.')
    const bytes = new Uint8Array(await file.arrayBuffer())
    const view = new DataView(bytes.buffer)
    const decoder = new TextDecoder()
    const u16 = i => view.getUint16(i, true)
    const u32 = i => view.getUint32(i, true)
    let end = bytes.length - 22
    while (end >= Math.max(0, bytes.length - 65557) && u32(end) !== 0x06054b50) end--
    if (end < Math.max(0, bytes.length - 65557)) throw new Error('Selecione uma planilha .xlsx.')
    const entries = new Map()
    let offset = u32(end + 16)
    for (let i = 0; i < u16(end + 10); i++) {
      if (u32(offset) !== 0x02014b50) throw new Error('Arquivo Excel inválido.')
      const nameLength = u16(offset + 28)
      const name = decoder.decode(bytes.subarray(offset + 46, offset + 46 + nameLength))
      entries.set(name, { method: u16(offset + 10), size: u32(offset + 20), start: u32(offset + 42) })
      offset += 46 + nameLength + u16(offset + 30) + u16(offset + 32)
    }
    async function xml(path) {
      const entry = entries.get(path)
      if (!entry) return null
      const start = entry.start + 30 + u16(entry.start + 26) + u16(entry.start + 28)
      let stream = new Blob([bytes.subarray(start, start + entry.size)]).stream()
      if (entry.method === 8) stream = stream.pipeThrough(new DecompressionStream('deflate-raw'))
      else if (entry.method !== 0) throw new Error('Compactação do Excel incompatível.')
      const reader = stream.getReader()
      let size = 0
      const chunks = []
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        size += value.length
        if (size > 48000000) { await reader.cancel(); throw new Error('Aba muito grande para importar.') }
        chunks.push(value)
      }
      const doc = new DOMParser().parseFromString(await new Blob(chunks).text(), 'application/xml')
      if (doc.querySelector('parsererror')) throw new Error('XML inválido na planilha.')
      return doc
    }
    const shared = await xml('xl/sharedStrings.xml')
    const texts = shared ? children(shared, 'si').map(strings) : []
    for (const path of entries.keys()) {
      if (!/^xl\/worksheets\/[^/]+\.xml$/.test(path)) continue
      const sheet = await xml(path)
      const rel = await xml(path.replace(/\/([^/]+)$/, '/_rels/$1.rels'))
      const targets = new Map(rel ? children(rel, 'Relationship').map(r => [r.getAttribute('Id'), r.getAttribute('Target')]) : [])
      const links = new Map(children(sheet, 'hyperlink').map(h => [h.getAttribute('ref'), targets.get(h.getAttribute('r:id'))]))
      let columns
      const rows = []
      for (const row of children(sheet, 'row')) {
        const cells = new Map()
        for (const cell of children(row, 'c')) {
          const address = cell.getAttribute('r')
          const raw = children(cell, 'v')[0]?.textContent || ''
          const type = cell.getAttribute('t')
          const value = type === 's' ? texts[Number(raw)] : type === 'inlineStr' ? strings(cell) : raw
          cells.set(address.replace(/\d/g, ''), { value: (value || '').trim(), link: links.get(address) })
        }
        if (!columns) {
          const labels = new Map([...cells].map(([col, c]) => [c.value.toLowerCase(), col]))
          if (headers.every(h => labels.has(h))) columns = headers.map(h => labels.get(h))
        } else {
          const values = columns.map((col, i) => {
            const cell = cells.get(col)
            return (i >= 5 && cell?.link) || cell?.value || ''
          })
          if (values[0]) rows.push(values)
        }
      }
      if (columns && rows.length) return rows
    }
    throw new Error('A planilha precisa conter os sete cabeçalhos da Functional Fitness e ao menos um exercício.')
  }
  globalThis.GymHomeReadWorkbook = workbook
})()
