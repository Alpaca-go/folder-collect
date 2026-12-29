export interface Contact {
  id: string
  name: string
  category: 'brand' | 'packaging' | 'ip'
}

export const contacts: Contact[] = [
  { id: '1', name: '九州美学', category: 'brand' },
  { id: '2', name: '一剂良方', category: 'brand' },
  { id: '3', name: '厨道湘菜', category: 'brand' },
  { id: '4', name: '冯烫烫', category: 'brand' },
  { id: '5', name: '蛙耶', category: 'brand' },
  { id: '6', name: '668香辣虾', category: 'brand' },
  { id: '7', name: '引养黄精礼盒', category: 'packaging' },
  { id: '8', name: '端午礼盒2026', category: 'packaging' },
  { id: '9', name: '弘元宜生', category: 'packaging' },
  { id: '10', name: '中秋礼盒2026', category: 'packaging' },
  { id: '11', name: '端午礼盒2025', category: 'packaging' },
  { id: '12', name: '中秋礼盒2025', category: 'packaging' },
  { id: '13', name: '引养黑芝麻丸', category: 'packaging' },
  { id: '14', name: '来菜', category: 'packaging' },
  { id: '15', name: '米酷与动友们', category: 'ip' },
  { id: '16', name: 'kiki熊', category: 'ip' },
  { id: '17', name: '小雷加速器', category: 'ip' },
  { id: '18', name: '磨牙兔', category: 'ip' },
  { id: '19', name: '香港甜心屋', category: 'ip' },
  { id: '20', name: '思味兔', category: 'ip' },
]
