// gene-switch.js
// 实现 gene-section 左侧按钮点击切换右侧内容

// 12个测试内容，id与按钮一一对应
const geneInfoHtmls = {
  'gene-btn-1': '<div class="hp-abstract-inner">\n' +
      '  <ul class="hp-list level-1">\n' +
      '    <li>\n' +
      '      <span class="gene-main-title">From the Perspective of the Technology Chain —— Project Design</span><div class="dividingline"></div>\n' +
      '      <b>Consultation with Prof. Xi Chen</b><br>\n' +
      '      Professor at the School of Life Sciences, Nanjing Agricultural University<br>\n' +
        '      <img src="https://static.igem.wiki/teams/5855/ihp/chenxi.webp" alt="Prof. Xi Chen" class="hp-image man-pic"><br>\n' +
      '      <b>Key Insights</b>\n' +
      '      <ul class="hp-list level-2">\n' +
      '        <li>Cost control, functional improvement, and market feasibility were identified as the three pillars for moving forward.</li>\n' +
      '        <li>Laboratory resources and feasibility should always define the project’s boundaries.</li>\n' +
      '        <li>These insights helped us finalize bacterial cellulose functional optimization as the technical focus.</li>\n' +
      '      </ul>\n' +
      '    </li>\n' +
      '  </ul>\n' +
      '</div>\n',
  'gene-btn-2': '<div class="hp-abstract-inner">\n' +
      '  <ul class="hp-list level-1">\n' +
      '    <li>\n' +
      '      <span class="gene-main-title">From the Perspective of the Society Chain —— Stakeholders\' Needs</span><div class="dividingline"></div>Stakeholder Consultation<br>\n' +
      '      <img src="https://static.igem.wiki/teams/5855/ihp/stakeholder.webp" alt="Stakeholder Consultation" class="hp-image"><br>\n' +
      '      Questionnaire with 613 effective responses<br>\n' +
      '      <b>Key Insights</b>\n' +
      '      <ul class="hp-list level-2">\n' +
      '        <li>Safety concerns centered on ecological leakage (62.8%), long-term health risks (60.9%), and waste disposal (43.1%).</li>\n' +
      '        <li>Major obstacles to application included technological immaturity (74.9%) and high production costs (68.0%).</li>\n' +
      '        <li>Public acceptance of synthetic biology was recognized as another critical challenge (66.6%).</li>\n' +
      '      </ul>\n' +
      '    </li>\n' +
      '  </ul>\n' +
      '</div>\n',
  'gene-btn-3':
      '<div class="hp-abstract-inner">\n' +
      '  <ul class="hp-list level-1">\n' +
      '    <li>\n' +
      '      <span class="gene-main-title">Mutual Shaping of the Two Chains</span><div class="dividingline"></div>\n' +
      '      Our project scope and stakeholder analysis reinforced each other:\n' +
      '      <ul class="hp-list level-2">\n' +
      '        <li>Stakeholder feedback and questionnaire data revealed <b>cost, functionality, and acceptance</b> as the top concerns.</li>\n' +
      '        <li>These findings <b>confirmed the relevance</b> of our chosen scope on bacterial cellulose optimization.</li>\n' +
      '        <li>At the same time, defining this scope allowed us to <b>refine stakeholder analysis</b>, ensuring that our questions and data interpretation stayed focused on real industrial pain points.</li>\n' +
      '      </ul>\n' +
      '      Together, the two chains formed a loop where social needs validated and sharpened our technical direction.\n' +
      '    </li>\n' +
      '  </ul>\n' +
      '</div>',
  'gene-btn-4': '<div class="hp-abstract-inner">\n' +
      '  <ul class="hp-list level-1">\n' +
      '    <li>\n' +
      '      <span class="gene-main-title">From the Perspective of the Technology Chain —— Experiment Design</span><div class="dividingline"></div>\n' +
      '      <b>Consultation with Prof. Chong Zhang</b><br>\n' +
      '      <img src="https://static.igem.wiki/teams/5855/ihp/zhangchong-1.webp" alt="Prof. Chong Zhang" class="hp-image man-pic"><br>\n' +
      '      Professor at the College of Food Science and Technology, Nanjing Agricultural University<br>\n' +
      '      <b>Key Insights</b>\n' +
      '      <ul class="hp-list level-2">\n' +
      '        <li>At the current stage, <b>replicating and stabilizing experimental processes</b> must precede advanced optimization.</li>\n' +
      '        <li><b>Quorum sensing regulation</b> offers a promising path for yield enhancement by separating cell growth from exogenous gene expression.</li>\n' +
      '        <li>First-hand exposure to <b>physical bacterial cellulose samples</b> refined our material understanding and guided later functional design.</li>\n' +
      '      </ul>\n' +
      '    </li>\n' +
      '  </ul>\n' +
      '</div>',
  'gene-btn-5': '<div class="hp-abstract-inner">\n' +
      '  <ul class="hp-list level-1">\n' +
      '    <li>\n' +
      '      <span class="gene-main-title">From the Perspective of the Society Chain —— Ethical Problems</span><div class="dividingline"></div>\n' +
      '      <b>Visit to the Nanjing Institute of Product Quality Inspection</b><br>\n' +
      '      <img src="https://static.igem.wiki/teams/5855/ihp/zhijian.webp" alt="Visit to the Nanjing Institute of Product Quality Inspection" class="hp-image"><br>\n' +
      '      Members at the inspection center<br>\n' +
      '      <b>Key Insights</b>\n' +
      '      <ul class="hp-list level-2">\n' +
      '        <li>Public concerns center on <b>skin safety, lack of unified standards, and trust in new materials</b>.</li>\n' +
      '        <li>Key textile safety indicators include <b>formaldehyde limits (GB 18401-2010), pH (4.0–8.5), and color fastness</b>.</li>\n' +
      '        <li>These benchmarks provide a practical framework to <b>adapt bacterial cellulose fabrics to market standards</b>.</li>\n' +
      '      </ul>\n' +
      '    </li>\n' +
      '  </ul>\n' +
      '</div>\n',
  'gene-btn-6': '<div class="hp-abstract-inner">\n' +
      '  <ul class="hp-list level-1">\n' +
      '    <li>\n' +
      '      <span class="gene-main-title">Mutual Shaping of the Two Chains</span><div class="dividingline"></div>\n' +
      '      Our technical and ethical explorations continuously informed each other:\n' +
      '      <ul class="hp-list level-2">\n' +
      '        <li><b>Stakeholder safety concerns</b> directed us to study formal safety benchmarks.</li>\n' +
      '        <li>These benchmarks, in turn, <b>shaped our experimental design</b>, embedding compliance into process optimization.</li>\n' +
      '        <li>Together, they ensured that yield improvements progressed <b>hand in hand with biosafety and ethical responsibility</b>.</li>\n' +
      '      </ul>\n' +
      '      This feedback loop demonstrated how the "Double-Helix Model" allows experimental innovation to advance in parallel with public trust and regulatory alignment.\n' +
      '    </li>\n' +
      '  </ul>\n' +
      '</div>\n',
  'gene-btn-7': '<div class="hp-abstract-inner">\n' +
      '  <ul class="hp-list level-1">\n' +
      '    <li>\n' +
      '      <span class="gene-main-title">From the Perspective of the Technology Chain —— Optimization</span><div class="dividingline"></div>\n' +
      '      <b>Consultation with Prof. Hua Shen</b><br>\n' +
      '      <img src="https://static.igem.wiki/teams/5855/ihp/shenhua-1.webp" alt="Prof. Hua Shen" class="hp-image man-pic"><br>\n' +
      '      Professor at Donghua University, expert in textile materials<br>\n' +
      '      <b>Key Insights</b>\n' +
      '      <ul class="hp-list level-2">\n' +
      '        <li>Bacterial cellulose fabrics should not aim to directly replace traditional textiles, but rather position themselves as differentiated eco-materials.</li>\n' +
      '        <li>Functional weaknesses can be compensated through <b>multi-layer composite design</b> with traditional fibers.</li>\n' +
      '        <li>A B2B cooperation model is more feasible for entering the market compared to direct consumer targeting.</li>\n' +
      '      </ul>\n' +
      '    </li>\n' +
      '  </ul>\n' +
      '</div>\n',
  'gene-btn-8': '<div class="hp-abstract-inner">\n' +
      '  <ul class="hp-list level-1">\n' +
      '    <li>\n' +
      '      <span class="gene-main-title">From the Perspective of the Society Chain —— Prospect Exploration</span><div class="dividingline"></div>\n' +
      '      <b>Visit to Qingdao Textile Museum History Pavilion</b><br>\n' +
      '      <img src="https://static.igem.wiki/teams/5855/ihp/qingdao.webp" alt="Visit to Qingdao Textile Museum History Pavilion" class="hp-image"><br>\n' +
      '      A museum highlighting the history and development of the textile industry.<br>\n' +
      '      <b>Key Insights</b>\n' +
      '      <ul class="hp-list level-2">\n' +
      '        <li>Industrial adaptation is essential for new materials.</li>\n' +
      '        <li>Compatibility with existing machinery and workflows defines feasibility.</li>\n' +
      '      </ul>\n' +
      '      <b>Visit to Intertextile SHANGHAI Home Textiles Fair</b><br>\n' +
      '      <img src="https://static.igem.wiki/teams/5855/ihp/intertextile-1.webp" alt="Visit to Intertextile SHANGHAI Home Textiles Fair" class="hp-image man-pic"><br>\n' +
      '      A major international trade show for home textiles and accessories.<br>\n' +
      '      <b>Key Insights</b>\n' +
      '      <ul class="hp-list level-2">\n' +
      '        <li><b>Sustainability</b> has become the leading trend in the textile market.</li>\n' +
      '        <li>Market recognition of bacterial cellulose remains limited, despite strong interest in eco-materials.</li>\n' +
      '      </ul>\n' +
      '    </li>\n' +
      '  </ul>\n' +
      '</div>\n',
  'gene-btn-9': '<div class="hp-abstract-inner">\n' +
      '  <ul class="hp-list level-1">\n' +
      '    <li>\n' +
      '      <span class="gene-main-title">Mutual Shaping of the Two Chains</span><div class="dividingline"></div>\n' +
      '      At this stage, the Technology Chain and the Society Chain reinforced each other:\n' +
      '      <ul class="hp-list level-2">\n' +
      '        <li><b>From expert insights:</b> Prof. Shen’s recommendations on composite design directly informed our technical optimization.</li>\n' +
      '        <li><b>From industrial context:</b> The Qingdao Textile Museum emphasized industrial compatibility, pushing us to align our optimization work with existing production systems.</li>\n' +
      '        <li><b>From market trends:</b> The Intertextile Fair highlighted both opportunities and gaps, motivating us to strengthen material practicality and market communication.</li>\n' +
      '      </ul>\n' +
      '      Together, these inputs shaped an optimization strategy that is both <b>technically feasible</b> and <b>industrially relevant</b>, ensuring that our R&D advances in step with real-world adoption pathways.\n' +
      '    </li>\n' +
      '  </ul>\n' +
      '</div>\n',
  'gene-btn-10': '<div class="hp-abstract-inner">\n' +
      '  <ul class="hp-list level-1">\n' +
      '    <li>\n' +
      '      <span class="gene-main-title">From the Perspective of the Technology Chain —— Industrialization</span><div class="dividingline"></div>\n' +
      '      <b>SynCamp Unconference (Organized by Xiaohan Zhang, iGEM Ambassador)</b><br>\n' +
      '      <img src="https://static.igem.wiki/teams/5855/ihp/xiaohan.webp" alt="SynCamp Unconference" class="hp-image man-pic"><br>\n' +
      '      Xiaohan Zhang, iGEM 2025 Ambassador<br>\n' +
      '      <b>Key Insights</b>\n' +
      '      <ul class="hp-list level-2">\n' +
      '        <li>Mass-market entry is difficult due to <b>high production costs</b> and <b>low consumer acceptance</b> of environmental premiums.</li>\n' +
      '        <li><b>Light luxury positioning</b> offers a feasible entry point by leveraging material exclusivity and eco-friendly appeal.</li>\n' +
      '        <li><b>Phased industrialization</b> requires connecting with resources (e.g., testing institutions, pilot manufacturers) at each stage to avoid bottlenecks.</li>\n' +
      '      </ul>\n' +
      '    </li>\n' +
      '  </ul>\n' +
      '</div>\n',
  'gene-btn-11': '<div class="hp-abstract-inner">\n' +
      '  <ul class="hp-list level-1">\n' +
      '    <li>\n' +
      '      <span class="gene-main-title">From the Perspective of the Society Chain —— Promotion</span><div class="dividingline"></div>\n' +
      '      <b>Modern Synthesis</b><br>\n' +
      '      <img src="https://static.igem.wiki/teams/5855/ihp/jen.webp" alt="Modern Synthesis" class="hp-image man-pic-2"><br>\n' +
      '      Jen Keane, Co-founder and CEO of Modern Synthesis<br>\n' +
      '      <b>Key Insights</b>\n' +
      '      <ul class="hp-list level-2">\n' +
      '        <li><b>Storytelling before marketing</b> — effective communication begins with narratives that connect biotechnology to sustainability and aesthetics, rather than pure technical descriptions.</li>\n' +
      '        <li><b>B2B collaboration</b> is the main path for biomaterial promotion, focusing on cooperation with fashion brands and manufacturers instead of direct consumer targeting.</li>\n' +
      '        <li>Gradual scaling ensures material quality and consistency before mass publicity, preventing overextension and protecting brand credibility.</li>\n' +
      '        <li><b>Design integration</b> — embedding biological materials into creative design contexts helps make them emotionally resonant and commercially viable.</li>\n' +
      '      </ul>\n' +
      '    </li>\n' +
      '  </ul>\n' +
      '</div>\n',
  'gene-btn-12': '<div class="hp-abstract-inner">\n' +
      '  <ul class="hp-list level-1">\n' +
      '    <li>\n' +
      '      <span class="gene-main-title">Mutual Shaping of the Two Chains</span><div class="dividingline"></div>\n' +
      '      The industrialization and promotion dimensions formed a clear feedback loop that strengthened both sides:\n' +
      '      <ul class="hp-list level-2">\n' +
      '        <li>The <b>light-luxury positioning</b> from SynCamp offered a narrative direction for promotion, helping us frame bacterial cellulose around <b>refinement and sustainability</b> rather than mass appeal.</li>\n' +
      '        <li>Insights from Modern Synthesis reminded us that scaling up should align with <b>authentic storytelling and emotional engagement</b>, not just production expansion.</li>\n' +
      '        <li>The technology chain’s focus on <b>aesthetic and functional optimization</b> enriched the social chain’s ability to connect science with design and culture.</li>\n' +
      '      </ul>\n' +
      '    </li>\n' +
      '  </ul>\n' +
      '</div>\n'
};

window.addEventListener('DOMContentLoaded', function() {
  // gene-section 内唯一 sticky-content
  const infoBox = document.querySelector('.gene-section .sticky-content');
  // 默认显示第1个内容
  if (infoBox) infoBox.innerHTML = geneInfoHtmls['gene-btn-1'];
  // 只绑定点击事件，不生成按钮
  document.querySelectorAll('.gene-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      const id = btn.id;
      if (infoBox && geneInfoHtmls[id]) {
        infoBox.innerHTML = geneInfoHtmls[id];
      }
      // 高亮当前按钮
      document.querySelectorAll('.gene-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
});
