// Wrap a hand-drawn motif around the shell. Coordinates span one revolution.
export function paintShell(g, i, base, accent, symbol) {
  const A = '#' + accent,
    B = '#' + base,
    W = '#fff8e6'
  let seed = i * 561
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function dot(x, y, r, c, h = r, a = 0) {
    g.fillStyle = c
    g.beginPath()
    g.ellipse(x, y, r, h, a, 0, 7)
    g.fill()
  }
  function wave(y, amp, c, n = 4) {
    g.beginPath()
    for (let x = 0; x <= 512; x += 2)
      g.lineTo(x, y + amp * Math.sin((x * Math.PI * n) / 256))
    g.lineTo(512, 256)
    g.lineTo(0, 256)
    g.fillStyle = c
    g.fill()
  }
  function stamp(x, y, t, size, c) {
    g.font = 'bold ' + size + 'px sans-serif'
    g.fillStyle = c
    g.fillText(t, x, y)
  }
  function leaf(x, y, a) {
    g.save()
    g.translate(x, y)
    g.rotate(a)
    dot(0, 0, 15, '#38784e', 39)
    dot(-3, -3, 10, '#77ab55', 32)
    g.strokeStyle = '#cee884'
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(0, 34)
    g.lineTo(0, -31)
    g.stroke()
    g.restore()
  }
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  if (i === 17 || i === 7 || i === 8) {
    for (let n = 0; n < 64; n++) {
      const x = (n % 11) * 47 + rand() * 19,
        y = 22 + Math.floor(n / 11) * 43 + rand() * 16
      const r = 7 + rand() * 10
      if (i === 17) {
        dot(x, y, r, '#e34088', 0.72 * r, n)
        for (let k = 0; k < 7; k++)
          if (rand() > 0.24)
            dot(
              x + r * Math.cos(k),
              y + r * 0.81 * Math.sin(k),
              r * 0.3,
              '#452034',
              r * 0.56,
              k,
            )
        dot(x + 18, y + 15, 2.6, '#69213d')
      } else dot(x, y, r * 1.55, n % 3 ? A : i === 8 ? '#243832' : B, r, n)
    }
    return
  }
  if (i === 6) {
    wave(148, 16, '#84b95f')
    wave(171, 13, '#386f45')
    for (let x = 0; x < 512; x += 64) {
      leaf(x, 153, 0.85)
      leaf(x + 25, 158, -0.63)
    }
    for (let x = 0; x < 512; x += 85) {
      const y = 96 + 17 * Math.cos(x)
      for (let j = 0; j < 5; j++) {
        let a = j * 1.257
        dot(x + 15 * Math.sin(a), y + 15 * Math.cos(a), 10, W, 15, -a)
      }
      dot(x, y, 6, '#ffb835')
    }
    return
  }
  if (i === 16) {
    wave(178, 18, '#f5a944')
    for (let x = 0; x < 512; x += 128) {
      for (let s of [-1, 1]) {
        dot(x + 36 * s, 118, 16, A)
        dot(x + 36 * s, 118, 10, '#ffc097')
      }
      dot(x, 112, 40, A)
      dot(x, 126, 31, '#ffdaac', 23)
      for (let s of [-1, 1]) {
        dot(x + 13 * s, 109, 16, '#ffdaac')
        dot(x + 13 * s, 111, 4, '#2b1325', 6)
        dot(x + 20 * s, 124, 6, '#ff7f86', 3)
      }
      dot(x, 125, 4, A, 3)
      g.strokeStyle = A
      g.lineWidth = 3
      g.beginPath()
      g.arc(x, 127, 10, 0.25, 2.9)
      g.stroke()
      leaf(x + 60, 146, 0.5)
    }
    return
  }
  if (i === 2) {
    wave(82, 20, W)
    wave(164, 10, '#ff92a7')
    for (let x = 0; x < 512; x += 64) {
      dot(x, 122, 19, '#f32755', 23)
      for (let n = 0; n < 7; n++)
        dot(x + rand() * 21 - 10, 111 + rand() * 24, 1.8, W, 3)
      stamp(x, 101, '✦', 32, '#408346')
      stamp(x + 31, 150, '♥', 17, '#f54b76')
    }
    return
  }
  if (i === 5 || i === 1 || i === 4 || i === 12) {
    wave(82, 14, W)
    wave(89, 14, B)
    wave(159, 18, A)
    wave(169, 18, B)
    for (let j = 0; j < 55; j++) {
      let x = rand() * 512,
        y = rand() * 240,
        r = rand() * 11 + 3
      dot(x, y, r, '#ffffff66')
      dot(x - 1, y + 1, r * 0.75, B)
      dot(x + 2, y - 2, 1.7, W)
    }
    for (let x = 0; x < 512; x += 128) {
      if (i === 12) {
        for (let j = -2; j <= 2; j++) dot(x + j * 10, 144, 3, A, 23, j * 0.17)
        dot(x, 111, 30, A, 21)
        dot(x - 9, 105, 6, W, 3)
      } else stamp(x, 125, i === 1 ? '✧' : symbol, 51, W)
    }
    return
  }
  if (i === 3) {
    for (let j = 0; j < 12; j++)
      for (let n = 0; n < 6; n++)
        stamp(j * 43 + (n % 2) * 21, n * 40, '⬡', 50, '#ffe092')
    for (let x = 0; x < 512; x += 128) {
      dot(x, 121, 29, A, 20)
      for (let k of [-1, 1]) {
        dot(x + k * 9, 121, 5, B, 19)
        dot(x + k * 11, 98, 11, W, 16, k * 0.52)
      }
    }
    return
  }
  if (i === 9 || i === 10) {
    for (let j = 0; j < 13; j++) {
      g.strokeStyle = j % 2 ? A : W
      g.lineWidth = j % 2 ? 6 : 2
      g.beginPath()
      for (let n = 0; n < 14; n++) g.lineTo(j * 41 + rand() * 49, n * 20)
      g.stroke()
    }
    wave(184, 10, B)
  } else {
    for (let j = 0; j < 110; j++)
      dot(rand() * 512, rand() * 250, rand() * 2 + 1, W)
    for (let x = 0; x < 512; x += 64) {
      stamp(x, 116 + Math.sin(x * 0.07) * 18, symbol, x % 128 ? 26 : 54, A)
      stamp(x + 31, 88, '✦', 18, W)
    }
    wave(165, 12, A)
    wave(172, 12, B)
  }
}
