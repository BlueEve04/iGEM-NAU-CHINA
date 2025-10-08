// home.js
// 滚动动画：cl-final-dropped 图片随工厂进入视口逐渐显示、移动、消失，可逆
const lenis = new Lenis({
    duration: 1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    autoRaf: true,
    allowNestedScroll: true, // 允许嵌套滚动区域
});

function toggleContainer(btnElem) {
    var content = btnElem.previousElementSibling;
    if (content.classList.contains('expanded')) {
        content.classList.remove('expanded');
        btnElem.classList.remove('expanded');
        btnElem.innerHTML = '<img class="arrow-icon" src="https://static.igem.wiki/teams/5855/members/team-arrow.svg" alt="arrow" />Read more';
    } else {
        content.classList.add('expanded');
        btnElem.classList.add('expanded');
        btnElem.innerHTML = '<img class="arrow-icon" src="https://static.igem.wiki/teams/5855/members/team-arrow.svg" alt="arrow" />Collapse';
    }
}

// 页面加载时，内容区收起，按钮文字初始化
window.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.collapsible-content').forEach(function(content) {
        content.classList.remove('expanded');
    });
    document.querySelectorAll('.read-more-btn').forEach(function(btn) {
        btn.classList.remove('expanded');
        btn.innerHTML = '<img class="arrow-icon" src="https://static.igem.wiki/teams/5855/members/team-arrow.svg" alt="arrow" />Read more';
    });
});

// --- gene-btn 分组与弹窗功能 ---
let currentGeneBtnId = null;
let currentSection = null;
const geneBtnGroups = {
  s1: ['gene-btn-1', 'gene-btn-2', 'gene-btn-3'],
  s2: ['gene-btn-4', 'gene-btn-5', 'gene-btn-6'],
  s3: ['gene-btn-7', 'gene-btn-8', 'gene-btn-9'],
  s4: ['gene-btn-10', 'gene-btn-11', 'gene-btn-12']
};
const sectionHtml = {
  s1: '<div class="hp-abstract-inner">\n' +
      '  <ul class="hp-list level-1" >\n' +
      '    <li>\n' +
      '      <b  id="p1" class="smtt">Section 1 &nbsp; Project Design & Stakeholders\' Needs</b><br>\n' +
      '      In the practical advancement of the "Double-Helix Model", we first started from the project design of the Technology Chain, clarified the research direction by integrating team capabilities and industry pain points, and then tapped into the needs of stakeholders through the Society Chain to provide practical basis for technological optimization, thus forming a dynamic closed loop covering design, research, and feedback.<br><br>\n' +
      '\n' +
      '      <span class="smttt">From the Perspective of the Technology Chain —— Project Design</span><br>\n' +
      '      <b>Consultation with Prof. Xi Chen</b><br>\n' +
      '      <img src="https://static.igem.wiki/teams/5855/ihp/chenxi.webp" alt="Prof. Xi Chen" class="hp-image man-pic"><br>\n' +
      '      Professor at the School of Life Sciences, Nanjing Agricultural University<br>\n' +
      '      <b>Key Insights</b>\n' +
      '      <ul class="hp-list level-2">\n' +
      '        <li>Cost control, functional improvement, and market feasibility were identified as the three pillars for moving forward.</li>\n' +
      '        <li>Laboratory resources and feasibility should always define the project’s boundaries.</li>\n' +
      '        <li>These insights helped us finalize bacterial cellulose functional optimization as the technical focus.</li>\n' +
      '      </ul>\n' +
      '      <b>Why we explored:</b> At the start of the project, we faced the challenge of aligning <b>bacterial cellulose’s untapped potential</b> with the <b>concrete needs of the textile industry</b>. To clarify the technical scope, we sought advice from our PI, Prof. Xi Chen, whose experience in functional optimization of biological systems provided valuable direction.<br>\n' +
      '      <b>What we discovered:</b> From these discussions, we distilled three pressing issues for bio-based fabrics: <b>cost control, functional enhancement, and market acceptance</b>. Prof. Chen also emphasized the importance of working within our <b>laboratory conditions and accessible resources</b>, which prevented us from overextending the project beyond feasibility.<br>\n' +
      '      <b>How it shaped our project:</b> Guided by this input, we finalized our focus on the <b>functional optimization and industrialization pathway of bacterial cellulose fabrics</b>. This not only completed the design stage of the Technology Chain, but also set measurable priorities for downstream activities such as <b>strain screening, functional testing, and scalability assessment</b>.<br>\n' +
      '      <img src="https://static.igem.wiki/teams/5855/ihp/ihp1.webp" alt="Figure 1 | Discussing with our PI" class="hp-image all-pic-sm"><br>\n' +
      '      <ccc>Figure 1 | Discussing with our PI</ccc><br><br>\n' +
      '\n' +
      '      <span class="smttt">From the Perspective of the Society Chain —— Stakeholders\' Needs</span><br>\n' +
      '      <b id="p2">Stakeholder Consultation</b><br>\n' +
      '      <img src="https://static.igem.wiki/teams/5855/ihp/stakeholder-icon.webp" alt="Stakeholder Consultation" class="hp-image man-pic"><br>\n' +
      '      Questionnaire with 613 effective responses<br>\n' +
      '      <b>Key Insights</b>\n' +
      '      <ul class="hp-list level-2">\n' +
      '        <li>Safety concerns centered on ecological leakage (62.8%), long-term health risks (60.9%), and waste disposal (43.1%).</li>\n' +
      '        <li>Major obstacles to application included technological immaturity (74.9%) and high production costs (68.0%).</li>\n' +
      '        <li>Public acceptance of synthetic biology was recognized as another critical challenge (66.6%).</li>\n' +
      '      </ul>\n' +
      '      <b>Why we explored:</b> After defining our technical direction, we recognized that the success of bacterial cellulose fabrics depends not only on laboratory feasibility but also on <b>how stakeholders and the public perceive technology</b>. To gain evidence-based insights, we conducted an IHP questionnaire and organized the results into a systematic stakeholder framework.<br>\n' +
      '      <b>What we discovered:</b> Our analysis divided stakeholders into six categories: <b>researchers, testing institutions, textile enterprises, consumers, governments, and environmental organizations</b>. Each group emphasized different priorities, ranging from scientific validation and compliance standards to cost control, safety, and sustainability.<br>\n' +
      '      <br><ccc>Table 1 | The analysis of our stakeholders</ccc>\n' +
      '      <img src="https://static.igem.wiki/teams/5855/ihp/analysisofstakeholder.webp" alt="Table 1 | The analysis of our stakeholders" class="hp-image "><br>\n' +
      '      The questionnaire (613 responses) confirmed two critical themes:\n' +
      '      <ul class="hp-list level-2">\n' +
      '        <li>Safety concerns were widespread, with 62.8% highlighting ecological risks, 60.8% long-term health effects, and 43.1% disposal risks.</li>\n' +
      '        <li>Barriers to application included immature technology (74.9%), high production costs (68.0%), and low public acceptance (66.6%).</li>\n' +
      '      </ul>\n' +
      '      <b id="p3">How it shaped our project:</b> These findings reinforced the relevance of our stakeholder mapping while providing quantitative validation. The strong emphasis on biosafety led us to <b>integrate stricter containment considerations into our lab workflow</b>. Meanwhile, the economic and acceptance barriers highlighted by the public pushed us to <b>prioritize cost-reduction strategies and explore more engaging outreach activities</b>, ensuring alignment between the Technology Chain and Society Chain.<br><br>\n' +
      '\n' +
      '      <span class="smttt">Mutual Shaping of the Two Chains</span><br>\n' +
      '      Our project scope and stakeholder analysis reinforced each other:\n' +
      '      <ul class="hp-list level-2">\n' +
      '        <li>Stakeholder feedback and questionnaire data revealed <b>cost, functionality, and acceptance</b> as the top concerns.</li>\n' +
      '        <li>These findings <b>confirmed the relevance</b> of our chosen scope on bacterial cellulose optimization.</li>\n' +
      '        <li>At the same time, defining this scope allowed us to <b>refine stakeholder analysis</b>, ensuring that our questions and data interpretation stayed focused on real industrial pain points.</li>\n' +
      '      </ul>\n' +
      '      Together, the two chains formed a loop where social needs validated and sharpened our technical direction.\n' +
      '    </li>\n' +
      '  </ul>\n' +
      '</div>\n',
  s2:'<div class="hp-abstract-inner">\n' +
'  <ul class="hp-list level-1">\n' +
'    <li>\n' +
'      <b id="p1" class="smtt">Section 2 &nbsp; Experiment Design & Ethical Problems</b><br>\n' +
'      In the progression of the "Double-Helix Model", this stage emphasized both technical optimization and ethical safeguards. On the Technology Chain, we tackled yield improvement through expert consultation; on the Society Chain, we addressed public safety concerns by studying existing testing standards. The two chains intertwined, ensuring our experimental breakthroughs remained firmly anchored in ethical responsibility and industrial feasibility.<br><br>\n' +
'\n' +
'      <span class="smttt">From the Perspective of the Technology Chain —— Experiment Design</span><br>\n' +
'      <b>Consultation with Prof. Chong Zhang</b><br>\n' +
'      <img src="https://static.igem.wiki/teams/5855/ihp/zhangchong-1.webp" alt="Consultation with Prof. Chong Zhang" class="hp-image man-pic"><br>\n' +
'      Professor at the College of Food Science and Technology, Nanjing Agricultural University<br>\n' +
'      <b>Key Insights</b>\n' +
'      <ul class="hp-list level-2">\n' +
'        <li>At the current stage, <b>replicating and stabilizing experimental processes</b> must precede advanced optimization.</li>\n' +
'        <li><b>Quorum sensing regulation</b> offers a promising path for yield enhancement by separating cell growth from exogenous gene expression.</li>\n' +
'        <li>First-hand exposure to <b>physical bacterial cellulose samples</b> refined our material understanding and guided later functional design.</li>\n' +
'      </ul>\n' +
'      <b>Why we explored:</b> Facing the bottleneck of low bacterial cellulose yield, we sought guidance from Prof. Chong Zhang, a leading researcher in microbial fermentation and bacterial cellulose production.<br>\n' +
'      <b>What we discovered:</b> Prof. Zhang highlighted that our top priority was to <b>smooth experimental workflows</b> before pursuing optimization. More importantly, he proposed applying <b>quorum sensing signal regulation</b>, which reduces cell burden during early growth phases and induces target expression at high density. This targeted our core challenge and provided a clear optimization direction.<br>\n' +
'      <img src="https://static.igem.wiki/teams/5855/ihp/group-photo.webp" alt="Interview with Prof. Zhang Chong" class="hp-image all-pic-sm"><br>\n' +
'      <ccc>Figure 2 | Interview with Prof. Zhang Chong and observation of bacterial cellulose samples</ccc><br>\n' +
'      <b>How it shaped our project:</b> This concept became the <b>key framework</b> for our subsequent strain modification strategies. Furthermore, observing bacterial cellulose samples firsthand <b>deepened our grasp of its texture and morphology</b>, which in turn informed our design thinking for fabric applications.<br><br>\n' +
'\n' +
'      <span class="smttt" id="p2">From the Perspective of the Society Chain —— Ethical Problems</span><br>\n' +
'      <b>Visit to the Nanjing Institute of Product Quality Inspection</b><br>\n' +
'      <img src="https://static.igem.wiki/teams/5855/ihp/zhijian.webp" alt="Visit to Nanjing Institute of Product Quality Inspection" class="hp-image all-pic-sm"><br>\n' +
'      Members at the inspection center<br>\n' +
'      <b>Key Insights</b>\n' +
'      <ul class="hp-list level-2">\n' +
'        <li>Public concerns center on <b>skin safety, lack of unified standards, and trust in new materials</b>.</li>\n' +
'        <li>Key textile safety indicators include <b>formaldehyde limits (GB 18401-2010), pH (4.0–8.5), and color fastness</b>.</li>\n' +
'        <li>These benchmarks provide a practical framework to <b>adapt bacterial cellulose fabrics to market standards</b>.</li>\n' +
'      </ul>\n' +
'      <b>Why we explored:</b> Questionnaires revealed widespread public worries about the safety of bacterial cellulose fabrics, particularly for <b>skin contact</b> and <b>the absence of established testing protocols</b>. To address these doubts, we visited the Nanjing Institute of Product Quality Inspection.<br>\n' +
'      <b>What we discovered:</b> Experts explained that while bacterial cellulose is not yet included in their testing catalogue, <b>mandatory textile standards (formaldehyde, pH, color fastness)</b> are directly relevant to our colored fabrics. These standards clarified <b>how our temperature-controlled one-step synthesis could be aligned with mature safety frameworks</b>.<br>\n' +
'      <b>How it shaped our project:</b> By mapping our innovation against existing testing criteria, we established <b>a safety-first mindset</b> early in R&D. This guided our choices of bio-colorants, temperature controls, and design of validation experiments, ensuring our method remains both <b>innovative and compliant</b>.<br>\n' +
'      <img src="https://static.igem.wiki/teams/5855/ihp/zhijianxuexi.webp" alt="Members visiting Supervision and Inspection Center" class="hp-image all-pic-sm"><br>\n' +
'      <ccc>Figure 3 | Members visiting and studying at the Supervision and Inspection Center</ccc><br><br>\n' +
'\n' +
'      <span class="smttt" id="p3">Mutual Shaping of the Two Chains</span><br>\n' +
'      <ul class="hp-list level-2">\n' +
'        <li><b>Stakeholder safety concerns</b> directed us to study formal safety benchmarks.</li>\n' +
'        <li>These benchmarks, in turn, <b>shaped our experimental design</b>, embedding compliance into process optimization.</li>\n' +
'        <li>Together, they ensured that yield improvements progressed <b>hand in hand with biosafety and ethical responsibility</b>.</li>\n' +
'      </ul>\n' +
'      This feedback loop demonstrated how the "Double-Helix Model" allows experimental innovation to advance in parallel with public trust and regulatory alignment.\n' +
'    </li>\n' +
'  </ul>\n' +
'</div>\n',
  s3: '<div class="hp-abstract-inner">\n' +
'  <ul class="hp-list level-1">\n' +
'    <li>\n' +
'      <b id="p1" class="smtt">Section 3 &nbsp; Optimization & Prospect Exploration</b><br>\n' +
'      In this stage of the "Double-Helix Model", we focused on technological optimization in the Technology Chain and industrial prospect exploration in the Society Chain. Through expert interviews, museum visits, and industry fairs, we ensured that technical progress aligned with industrial realities and future market demands.<br><br>\n' +
'\n' +
'      <span class="smttt">From the Perspective of the Technology Chain —— Optimization</span><br>\n' +
'      <b>Consultation with Prof. Hua Shen</b><br>\n' +
'      <img src="https://static.igem.wiki/teams/5855/ihp/shenhua-1.webp" alt="Prof. Hua Shen Interview" class="hp-image man-pic"><br>\n' +
'      Professor at Donghua University, expert in textile materials<br>\n' +
'      <b>Key Insights</b>\n' +
'      <ul class="hp-list level-2">\n' +
'        <li>Bacterial cellulose fabrics should not aim to directly replace traditional textiles, but rather position themselves as differentiated eco-materials.</li>\n' +
'        <li>Functional weaknesses can be compensated through <b>multi-layer composite design</b> with traditional fibers.</li>\n' +
'        <li>A <b>B2B cooperation model</b> is more feasible for entering the market compared to direct consumer targeting.</li>\n' +
'      </ul>\n' +
'      <b>Why we explored:</b> We interviewed Prof. Hua Shen to address the bottleneck of adapting bacterial cellulose fabrics to industrial settings and to clarify pathways for optimization.<br>\n' +
'      <b>What we discovered:</b> Prof. Shen advised that instead of competing with cotton and other established textiles, bacterial cellulose should enter the market as an <b>eco-friendly complement</b>. He proposed combining bacterial cellulose with traditional fibers to improve durability while retaining sustainability. Additionally, he highlighted that B2B partnerships with downstream manufacturers could reduce barriers to implementation.<br>\n' +
'      <b>How it shaped our project:</b> These suggestions inspired us to <b>prioritize composite material structures and industrial collaborations</b> in our optimization strategy. Furthermore, his reminder about consumers’ cognitive barriers reinforced the need for <b>clear and visual communication</b> when demonstrating the advantages of bacterial cellulose fabrics.<br>\n' +
'      <img src="https://static.igem.wiki/teams/5855/ihp/shenhuaxuexi.webp" alt="Online communication with Prof. Hua Shen" class="hp-image all-pic-sm"><br>\n' +
'      <ccc>Figure 4 | Having an online communication with Professor Shen Hua</ccc><br><br>\n' +
'\n' +
'      <span class="smttt" id="p2">From the Perspective of the Society Chain —— Prospect Exploration</span><br>\n' +
'      <b>Visit to Qingdao Textile Museum History Pavilion</b><br>\n' +
'      <img src="https://static.igem.wiki/teams/5855/ihp/qingdao.webp" alt="Qingdao Textile Museum Visit" class="hp-image all-pic-sm"><br>\n' +
'      A museum highlighting the history and development of the textile industry.<br>\n' +
'      <b>Key Insights</b>\n' +
'      <ul class="hp-list level-2">\n' +
'        <li>Industrial adaptation is essential for new materials.</li>\n' +
'        <li>Compatibility with existing machinery and workflows defines feasibility.</li>\n' +
'      </ul>\n' +
'      <b>Why we explored:</b> We visited the Qingdao Textile Museum History Pavilion to understand the development trajectory of the textile industry and to assess how new materials historically achieved adoption.<br>\n' +
'      <b>What we discovered:</b> The museum showed that every innovation in textiles succeeded only when it <b>aligned with existing industrial foundations</b>. The production logic and machinery of the textile sector create thresholds that new materials must meet.<br>\n' +
'      <b>How it shaped our project:</b> This reinforced the need to <b>design bacterial cellulose fabrics compatible with conventional textile equipment and processes</b>, ensuring scalability and lowering industrialization thresholds.<br>\n' +
'      <img src="https://static.igem.wiki/teams/5855/ihp/qingdaoxuexi.webp" alt="Member learning about textile history" class="hp-image all-pic-sm"><br>\n' +
'      <ccc>Figure 5 | Member learning about the development history of textiles at the museum</ccc><br><br>\n' +
'\n' +
'      <b>Visit to Intertextile SHANGHAI Home Textiles Fair</b><br>\n' +
'      <img src="https://static.igem.wiki/teams/5855/ihp/intertextile-1.webp" alt="Intertextile Shanghai Fair" class="hp-image man-pic"><br>\n' +
'      A major international trade show for home textiles and accessories.<br>\n' +
'      <b>Key Insights</b>\n' +
'      <ul class="hp-list level-2">\n' +
'        <li><b>Sustainability</b> has become the leading trend in the textile market.</li>\n' +
'        <li>Market recognition of bacterial cellulose remains limited, despite strong interest in eco-materials.</li>\n' +
'      </ul>\n' +
'      <b>Why we explored:</b> We attended the Intertextile SHANGHAI Home Textiles Fair to investigate industry trends and evaluate the commercial potential of bacterial cellulose fabrics.<br>\n' +
'      <b>What we discovered:</b> Most exhibitors and buyers emphasized <b>sustainability and environmental protection</b> as industry priorities. However, bacterial cellulose fabrics were almost absent from the fair, underlining both the <b>forward-looking nature of our project</b> and the need to improve visibility and practicality.<br>\n' +
'      <b>How it shaped our project:</b> This guided us to incorporate <b>visual comparative demonstrations</b> in our outreach, showcasing the superior environmental performance of bacterial cellulose relative to traditional fabrics. Such efforts help overcome cognitive barriers and build recognition in a market increasingly focused on green materials.<br>\n' +
'      <img src="https://static.igem.wiki/teams/5855/ihp/intertextilexuexi.webp" alt="Member visiting the Home Textile Fair" class="hp-image all-pic-sm"><br>\n' +
'      <ccc>Figure 6 | Member visiting the Home Textile Fair</ccc><br><br>\n' +
'\n' +
'      <span class="smttt" id="p3">Mutual Shaping of the Two Chains</span><br>\n' +
'      <ul class="hp-list level-2">\n' +
'        <li><b>From expert insights:</b> Prof. Shen’s recommendations on composite design directly informed our technical optimization.</li>\n' +
'        <li><b>From industrial context:</b> The Qingdao Textile Museum emphasized industrial compatibility, pushing us to align our optimization work with existing production systems.</li>\n' +
'        <li><b>From market trends:</b> The Intertextile Fair highlighted both opportunities and gaps, motivating us to strengthen material practicality and market communication.</li>\n' +
'      </ul>\n' +
'      Together, these inputs shaped an optimization strategy that is both <b>technically feasible</b> and <b>industrially relevant</b>, ensuring that our R&D advances in step with real-world adoption pathways.\n' +
'    </li>\n' +
'  </ul>\n' +
'</div>\n',
  s4: '<div class="hp-abstract-inner">\n' +
'  <ul class="hp-list level-1">\n' +
'    <li>\n' +
'      <b id="p1" class="smtt" id="p1">Section 4 &nbsp; Industrialization & Promotion</b><br>\n' +
'      At this stage of the "Double-Helix Model", we emphasized two priorities: <b>industrialization</b> within the Technology Chain and <b>promotion</b> within the Society Chain. By participating in professional business discussions and international exchanges, we aimed to refine our industrialization pathway and explore sustainable promotion strategies, ensuring that technological innovation is continuously linked to market realization.<br><br>\n' +
'\n' +
'      <span class="smttt">From the Perspective of the Technology Chain —— Industrialization</span><br>\n' +
'      <b>SynCamp Unconference (Organized by Xiaohan Zhang, iGEM Ambassador)</b><br>\n' +
'      <img src="https://static.igem.wiki/teams/5855/ihp/xiaohan.webp" alt="SynCamp Unconference" class="hp-image man-pic"><br>\n' +
'      Xiaohan Zhang, iGEM 2025 Ambassador<br>\n' +
'      <b>Key Insights</b>\n' +
'      <ul class="hp-list level-2">\n' +
'        <li>Mass-market entry is difficult due to <b>high production costs</b> and <b>low consumer acceptance</b> of environmental premiums.</li>\n' +
'        <li><b>Light luxury positioning</b> offers a feasible entry point by leveraging material exclusivity and eco-friendly appeal.</li>\n' +
'        <li><b>Phased industrialization</b> requires connecting with resources (e.g., testing institutions, pilot manufacturers) at each stage to avoid bottlenecks.</li>\n' +
'      </ul>\n' +
'      <b>Why we explored:</b> To clarify the industrialization pathway for bacterial cellulose fabrics, we joined SynCamp Unconference, where experienced entrepreneurs in the synthetic biology field shared their lessons on commercial transformation.<br>\n' +
'      <b>What we discovered:</b> Industry veterans highlighted the dual challenge of cost and consumer acceptance. Instead of aiming directly at the mass market, it is more feasible to position bacterial cellulose as a <b>high-end, light luxury material</b>. By emphasizing unique texture and environmental value, we can build an early market presence and gradually optimize costs. The phased resource-binding logic — testing institutions for lab scale, manufacturers for pilot scale — provided us with <b>a structured roadmap to ensure smooth industrialization progress</b>.<br>\n' +
'      <b>How it shaped our project:</b> These insights drove us to <b>prioritize material texture and functional refinement over mass production</b> in our optimization strategy. Aligning with the light luxury market not only makes initial implementation feasible but also allows us to accumulate industrial and consumer experience, reducing the risks of premature scaling.<br>\n' +
'      <img src="https://static.igem.wiki/teams/5855/ihp/zhangxiaohanxuexi.webp" alt="Learning from veterans" class="hp-image all-pic-sm"><br>\n' +
'      <ccc>Figure 7 | Learning from veterans in the commercialization of synthetic biology</ccc><br><br>\n' +
'\n' +
'      <span class="smttt" id="p2">From the Perspective of the Society Chain —— Promotion</span><br>\n' +
'      <b>Modern Synthesis</b><br>\n' +
'      <img src="https://static.igem.wiki/teams/5855/ihp/jen.webp" alt="Interview with Jen Keane" class="hp-image all-pic-sm"><br>\n' +
'      Jen Keane, Co-founder and CEO of Modern Synthesis<br>\n' +
'      <b>Key Insights</b>\n' +
'      <ul class="hp-list level-2">\n' +
'        <li><b>Storytelling before marketing</b> — effective communication begins with narratives that connect biotechnology to sustainability and aesthetics, rather than pure technical descriptions.</li>\n' +
'        <li><b>B2B collaboration</b> is the main path for biomaterial promotion, focusing on cooperation with fashion brands and manufacturers instead of direct consumer targeting.</li>\n' +
'        <li><b>Gradual scaling</b> ensures material quality and consistency before mass publicity, preventing overextension and protecting brand credibility.</li>\n' +
'        <li><b>Design integration</b> — embedding biological materials into creative design contexts helps make them emotionally resonant and commercially viable.</li>\n' +
'      </ul>\n' +
'      <b>Why we explored:</b> To refine our project’s social impact strategy, we sought to understand how successful biomaterial startups communicate their innovation to the public. By interviewing Jen Keane, co-founder of Modern Synthesis, we aimed to explore how bacterial cellulose can <b>be positioned, narrated, and popularized beyond the lab</b> — transforming scientific output into <b>recognizable cultural value</b>.<br>\n' +
'      <b>What we discovered:</b> Modern Synthesis promotes biomaterials through <b>collaborations with leading fashion brands</b>, enabling synthetic biology to enter mainstream design contexts. Their communication emphasizes <b>values of circularity, creativity, and sustainability</b>, shifting public focus from “what it is” to “what it means.” Instead of large-scale advertising, they rely on <b>story-driven exhibitions, media features, and design partnerships</b> to foster curiosity and recognition. The company strategically avoids premature mass marketing, emphasizing that <b>public engagement should grow alongside production maturity</b> to maintain authenticity.<br>\n' +
'      <b>How it shaped our project:</b> This exchange encouraged us to reconsider how we define promotion in the social chain of our Double-Helix Model. We realized that impactful communication requires <b>emotion, narrative, and gradual expansion</b>. Inspired by Modern Synthesis, we plan to:<br>\n' +
'      <ul class="hp-list level-2">\n' +
'        <li>Frame our bacterial cellulose as <b>a fusion of biotechnology and sustainability</b>, not just a new material.</li>\n' +
'        <li>Focus on <b>storytelling-based engagement</b>, using visual design and educational media to connect with broader audiences.</li>\n' +
'        <li>Adopt a <b>phased communication strategy</b>, aligning our outreach with project maturity to ensure clarity, credibility, and resonance.</li>\n' +
'      </ul>\n' +
'      <img src="https://static.igem.wiki/teams/5855/ihp/modern.webp" alt="Interview with Jen Keane" class="hp-image" style="zoom: 0.2!important;"><br>\n' +
'      <ccc>Figure 8 | Interview with Jen Keane, discussing storytelling and communication strategies for biomaterials</ccc><br><br>\n' +
'\n' +
'      <span class="smttt" id="p3">Mutual Shaping of the Two Chains</span><br>\n' +
'      <ul class="hp-list level-2">\n' +
'        <li>The <b>light-luxury positioning</b> from SynCamp offered a narrative direction for promotion, helping us frame bacterial cellulose around <b>refinement and sustainability</b> rather than mass appeal.</li>\n' +
'        <li>Insights from Modern Synthesis reminded us that scaling up should align with <b>authentic storytelling and emotional engagement</b>, not just production expansion.</li>\n' +
'        <li>The technology chain’s focus on <b>aesthetic and functional optimization</b> enriched the social chain’s ability to connect science with design and culture.</li>\n' +
'      </ul>\n' +
'      Together, these insights allowed us to link <b>technical growth with meaningful communication</b>, ensuring that industrialization and outreach advance in harmony.\n' +
'    </li>\n' +
'  </ul>\n' +
'</div>\n'
};
// gene-btn 点击事件
window.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('.gene-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      currentGeneBtnId = this.id;
      for (const [section, ids] of Object.entries(geneBtnGroups)) {
        if (ids.includes(currentGeneBtnId)) {
          currentSection = section;
          break;
        }
      }
      // 高亮当前按钮
      document.querySelectorAll('.gene-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
    });
  });
  // 绑定 stickyfooter readmore 弹窗
  const readmoreBtn = document.getElementById('stickyinner-readmore');
  if (readmoreBtn) {
    readmoreBtn.addEventListener('click', showSectionPopup);
  }
});
// 弹窗生成与显示
function showSectionPopup() {
  const html = sectionHtml[currentSection || 's1'];
  let popup = document.getElementById('section-popup');
  if (!popup) {
    popup = document.createElement('div');
    popup.id = 'section-popup';
    popup.className = 'section-popup';
    // 关闭按钮
    const closeBtn = document.createElement('button');
    closeBtn.innerText = 'Close';
    closeBtn.className = 'section-popup-close';
    closeBtn.onclick = () => popup.remove();
    popup.appendChild(closeBtn);
    // 内容容器
    const contentDiv = document.createElement('div');
    contentDiv.id = 'section-popup-content';
    contentDiv.className = 'section-popup-content';
    popup.appendChild(contentDiv);
    document.body.appendChild(popup);
  }
  document.getElementById('section-popup-content').innerHTML = html;
  popup.style.display = 'flex';

  // 弹窗内容定位到对应锚点
  let anchorId = null;
  if (currentGeneBtnId) {
    anchorId = [
      'gene-btn-1','gene-btn-4','gene-btn-7','gene-btn-10'
    ].indexOf(currentGeneBtnId) !== -1 ? 'p1'
      : [
        'gene-btn-2','gene-btn-5','gene-btn-8','gene-btn-11'
      ].indexOf(currentGeneBtnId) !== -1 ? 'p2'
      : [
        'gene-btn-3','gene-btn-6','gene-btn-9','gene-btn-12'
      ].indexOf(currentGeneBtnId) !== -1 ? 'p3'
      : null;
  }
  // 滚动到锚点
  if (anchorId) {
    // 需要延迟，确保内容已渲染
    setTimeout(() => {
      const anchorElem = document.getElementById(anchorId);
      if (anchorElem) {
        anchorElem.scrollIntoView({behavior: 'smooth', block: 'start'});
      }
    }, 50);
  }
}
