import './profile-card-print.css'

const methods = [
  ['研究与分析', 'Research'],
  ['概念与视觉', 'Concept'],
  ['系统与延展', 'System'],
  ['应用与落地', 'Application'],
]

const keywords = ['品牌故事', '视觉系统', '叙事表达', '细节与质感', '温度与记忆点']

/** Typeset the small print in the 976 × 1414 coordinates of inner-card-01.
 * The original tab, letterhead, photographs and stamp stay on the stock.
 */
export default function ProfileCardPrint() {
  return (
    <svg
      className="profile-card-print"
      viewBox="0 0 976 1414"
      preserveAspectRatio="none"
      aria-hidden
    >
      {/* The first two lines follow the left edge of the postage stamp. */}
      <path fill="#f6eee3" d="M40 462H623V566H885V1376H40Z" />
      <g fontSize={31}>
        <text x={69} y={498}>专注品牌视觉、包装设计与IP形象设计，</text>
        <text x={69} y={544}>擅长从概念、视觉系统到应用落地，</text>
        <text x={69} y={590}>建立完整的品牌体系。也关注插画与叙事表达，</text>
        <text x={69} y={636}>希望让作品在清晰系统之外，保有温度与记忆点。</text>
        <text x={69} y={702}>喜欢从日常观察中提炼灵感，在理性结构与感性表达</text>
        <text x={69} y={748}>之间寻找平衡，让设计既有秩序，也有情绪与故事感。</text>
      </g>
      <g fontSize={35} fontWeight={600} letterSpacing={3}>
        <text x={69} y={833}>工作方式</text>
        <text x={69} y={1060}>设计关注</text>
      </g>
      <g className="profile-print-italic" fontSize={37}>
        <text x={244} y={833}>/ Method</text>
        <text x={244} y={1060}>/ Keywords</text>
      </g>
      <g stroke="#bc9c78" strokeWidth={2}>
        <line x1={385} x2={860} y1={820} y2={820} />
        <line x1={412} x2={860} y1={1047} y2={1047} />
      </g>
      {methods.map(([name, translation], i) => (
        <g key={name} transform={`translate(${69 + i * 207} 0)`}>
          <text y={893} className="profile-print-italic" fontSize={41}>0{i + 1}</text>
          <text y={937} fontSize={30}>{name}</text>
          <text y={974} className="profile-print-italic" fontSize={32}>{translation}</text>
        </g>
      ))}
      <g fontSize={28}>
        {keywords.map((word, i) => (
          <text key={word} x={[69, 216, 363, 510, 685][i]} y={1127}>{word}</text>
        ))}
      </g>
      <g className="profile-print-italic" opacity={0.72}>
        <text x={69} y={1234} fontSize={80}>Let's make something</text>
        <text x={69} y={1335} fontSize={103}>Clear &amp; Memorable</text>
      </g>
    </svg>
  )
}
