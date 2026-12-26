const PAW_BOX = { left: 48, top: 17, size: 160 }

const PAW_OUTLINE =
  'M197 98C200 102 200 108 199 113C198 118 195 122 191 125C187 128 182 131 177 133C172 135 166 133 163 136C160 139 161 146 159 150C157 154 154 158 151 161C148 164 143 166 139 168C135 170 130 170 125 170C120 170 115 169 111 167C107 165 104 162 100 159C96 156 93 153 89 151C85 149 81 148 77 146C73 144 68 141 65 138C62 135 59 130 57 126C55 122 55 117 55 112C55 107 57 102 59 98C61 94 67 91 69 87C71 83 70 80 69 75C68 70 66 64 66 59C66 54 68 48 71 44C74 40 78 36 83 35C88 34 96 40 101 39C106 38 107 32 111 29C115 26 120 23 125 23C130 23 135 24 139 27C143 30 146 36 149 40C152 44 154 46 158 48C162 50 169 48 174 49C179 50 184 53 186 57C188 61 189 67 189 72C189 77 183 82 184 86C185 90 194 94 197 98z'

const PAD =
  'M146 121C147 126 151 131 151 136C151 141 149 148 146 152C143 156 137 159 132 160C127 161 122 161 117 160C112 159 108 156 104 153C100 150 99 146 96 144C93 142 91 143 87 141C83 139 77 137 73 134C69 131 65 126 64 121C63 116 64 110 66 105C68 100 73 95 77 93C81 91 88 92 92 91C96 90 100 88 104 86C108 84 113 82 117 82C121 82 126 83 130 85C134 87 138 92 140 96C142 100 142 105 143 109C144 113 145 116 146 121z'

const PAW_PADS = [
  PAD,
  toe({ x: 87, y: 62 }, { long: 18, short: 12 }, 78),
  toe({ x: 124, y: 55 }, { long: 24, short: 15.5 }, -77),
  toe({ x: 159, y: 76 }, { long: 24, short: 15.5 }, -47),
  toe({ x: 170, y: 110 }, { long: 18, short: 12 }, -16)
]

function toe(
  middle: { readonly x: number; readonly y: number },
  { long, short }: { readonly long: number; readonly short: number },
  degrees: number
): string {
  const angle = (degrees * Math.PI) / 180
  const x = long * Math.cos(angle)
  const y = long * Math.sin(angle)
  const half = `A${long} ${short} ${degrees} 0 1`
  return `M${middle.x - x} ${middle.y - y}${half} ${middle.x + x} ${middle.y + y}${half} ${middle.x - x} ${middle.y - y}z`
}

export { PAW_BOX, PAW_OUTLINE, PAW_PADS }
