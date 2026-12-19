window.GK_DATA = window.GK_DATA || {};
window.GK_DATA.english = window.GK_DATA.english || {};

window.GK_DATA.english.meta = {
  name: "外语",
  score: 150,
  duration: 120,
  structure: "听力30分；阅读理解15题，每题2.5分，共37.5分；七选五5题，每题2.5分，共12.5分；完形填空15题，每题1分，共15分；语法填空10题，每题1.5分，共15分；应用文写作15分；读后续写25分",
  paper: "全国统一试卷（新课标II卷，含听力）",
  examTips: [
    "120分钟150分，建议这样分：听力20分钟，阅读加七选五35分钟，完形12分钟，语法填空8分钟，应用文18分钟，读后续写22分钟，最后留5分钟检查涂卡。",
    "听力题必须抢读选项，圈出数字、时间、地点和职业；短对话抓 but、however、actually 后面的内容，长独白跟着选项顺序走。",
    "阅读先看题干再回原文，题目顺序基本对应原文顺序；七选五盯住空格前后的指代和逻辑词；完形先通读全文再动笔，别一空一空硬填。",
    "写作先列要点再写：应用文把题干信息逐条打钩，读后续写先抄好两个段首句；卷面干净、要点齐全，比堆砌复杂句更能拿分。"
  ]
};

window.GK_DATA.english.nodes = [
  {
    id: "e-listen-key",
    title: "听力抓关键词与数字",
    era: "听力",
    span: "听力20小题，每题1.5分，共30分；第一节5题短对话，第二节15题短对话和独白",
    lab: "",
    color: "#4ea8de",
    brief: "听前读题划关键词，听中抓数字、时间、地点和转折",
    humor: "磁带不会为你倒带。读题那几秒不是让你发呆的，是让你先去偷看答案长什么样。",
    keypoints: [
      "数字辨音：thirteen 与 thirty、fifteen 与 fifty 靠重音区分，-teen 重音在后，-ty 重音在前",
      "时间运算：a quarter past / to、half past、a.m. 与 p.m.；听到提前、推迟就要做加减",
      "场景词定职业地点：platform 车站、menu 餐厅、prescription 药店、library 图书馆",
      "转折信号：but、however、actually、I'm afraid 后面才是答案",
      "否定与委婉：not...until、hardly、I'd love to but... 其实都在说不行",
      "计划与意愿：will、be going to、would rather 决定最后答案，听清谁在提议、谁在否决"
    ],
    examTip: "高考怎么考：第一节5题是短对话，答案是单个词或短句；第二节15题是短对话和独白，选项常做同义替换。做题先读选项预测内容，听的时候只盯题干关键词对应的信息，数字和时间题要边听边记。",
    keywords: ["数字辨音", "时间运算", "场景词", "转折信号", "读题预测"]
  },
  {
    id: "e-read-detail",
    title: "阅读理解细节题",
    era: "阅读理解",
    span: "阅读理解A、B、C、D四篇，15题，每题2.5分，共37.5分",
    lab: "reading",
    color: "#2ec4b6",
    brief: "回原文找同义替换，答案不靠印象靠证据",
    humor: "细节题就是侦探查案：原文是监控录像，选项是嫌疑人证词。证词跟录像对不上的，一律先关起来。",
    keypoints: [
      "定位三件套：题干关键词（人名、地名、数字、大写词、生僻名词）→ 回原文找对应句 → 比对选项",
      "同义替换：正确选项多是原文的改写（换词换句式），与原文一字不差的往往是陷阱",
      "绝对词要警惕：all、never、only、must、the most 出现时先找原文有没有依据",
      "范围与程度：原文说 some，选项改成 all；原文说可能，选项改成必然，都要排除",
      "三大干扰方式：因果倒置、先后颠倒、张冠李戴（把甲说的话安到乙头上）",
      "顺序原则：题目顺序基本与原文顺序一致，可用来定位和检查有没有漏看"
    ],
    examTip: "高考怎么考：细节题占阅读一半左右，A篇应用文最爱考时间、价格等具体信息。做题先圈题干里不容易被替换的词（数字、专有名词），回原文定位到句子，再把四个选项逐一代回比对，注意选项是否偷换主语、时间和范围。",
    keywords: ["定位", "同义替换", "绝对词", "范围偷换", "顺序原则"]
  },
  {
    id: "e-read-main",
    title: "主旨大意题",
    era: "阅读理解",
    span: "阅读理解四篇；说明文、议论文为主",
    lab: "reading",
    color: "#2ec4b6",
    brief: "抓主题句和高频词，答案要覆盖全文",
    humor: "选标题像给一桌菜起菜名：只写那道凉拌黄瓜不行，写成“人类饮食文化”也不行，得把桌上有的都算进去。",
    keypoints: [
      "主题句位置：首段末句、每段首句、尾段结论句是三大高发区",
      "高频核心词：全文反复出现的名词或概念，通常就是主题",
      "标题三标准：涵盖全文内容、不过度延伸、简洁有概括性",
      "排除项特征：只覆盖一个细节（以偏概全）、只提例子、文中没提、方向相反",
      "文体不同抓法不同：说明文抓对象加结论加意义，议论文抓观点加论据，记叙文抓事件加情感",
      "全文验证：选定答案后回看各段，确认每段都能被答案涵盖"
    ],
    examTip: "高考怎么考：常问 main idea、best title、the passage is mainly about。干扰项最多的是只覆盖某一段内容，以及话题正确但范围过大。做题先看首尾两段，再数高频词，最后用每段是否都被涵盖来做检验。",
    keywords: ["主题句", "高频词", "最佳标题", "以偏概全", "全文验证"]
  },
  {
    id: "e-read-infer",
    title: "推理判断题",
    era: "阅读理解",
    span: "阅读理解四篇；设问多为 infer、imply、suggest",
    lab: "reading",
    color: "#2ec4b6",
    brief: "原文信息加一步合理延伸，不能靠脑补",
    humor: "推理题考的是“原文说了半句，你把后半句说完整”，不是“原文没说，你替作者写续集”。脑洞太大，分数就跑了。",
    keypoints: [
      "推理等于原文信息加一步合理延伸，答案必须能在原文找到依据",
      "设问标志：What can we infer、What is implied、The author suggests that",
      "只靠常识和想象的选项排除；原文没提的比较（无中生有）排除",
      "正确答案常常是原文没直说、但逻辑上必然成立的那一个",
      "转折、因果、让步之后的内容往往是推理题的答案出处",
      "注意程度：原文说有影响，选项说决定性影响，属于过度推断"
    ],
    examTip: "高考怎么考：推理题常出现在B、C、D篇，选项看起来都合理，只有依据最扎实的那一个对。做题回到原文找出处，把选项与原文逐句对应；凡是原文没写、只靠生活常识推出的，一律不选。",
    keywords: ["一步延伸", "原文依据", "过度推断", "无中生有"]
  },
  {
    id: "e-read-word",
    title: "词义猜测题",
    era: "阅读理解",
    span: "阅读理解四篇；设问多为 What does the underlined word mean",
    lab: "reading",
    color: "#2ec4b6",
    brief: "不查词典，用上下文和构词法定词义",
    humor: "词义猜测题是给你四个中文意思，四个都认识，就是不知道该配哪个。别慌，答案不在词典里，在它的邻居嘴里。",
    keypoints: [
      "上下文四把钥匙：定义解释、举例说明、转折对比、因果关系",
      "构词法辅助：un-、dis-、mis- 表否定，-able 表可…的，-ment、-tion 表名词",
      "熟词生义要留意：常见词在特定语境里有新义，如 address 处理、last 持续、fine 罚款",
      "指代题：it、they、this、that 往前找最近且单复数一致的名词",
      "先判词性：作主语宾语是名词，修饰名词是形容词，修饰动词或全句是副词",
      "代入检验：把四个词义代回原句，看哪一个逻辑通顺、情感方向一致"
    ],
    examTip: "高考怎么考：所考词多为生僻词或熟词生义，选项是四个释义。做题先看词所在句，再看前后句的逻辑关系，必要时用构词法缩小范围；代回原句后如果整句读起来别扭，说明选错了。",
    keywords: ["上下文线索", "构词法", "熟词生义", "指代", "代入检验"]
  },
  {
    id: "e-read-attitude",
    title: "观点态度题",
    era: "阅读理解",
    span: "阅读理解四篇；设问多为 How does the author feel about",
    lab: "reading",
    color: "#2ec4b6",
    brief: "找作者的评价性语言，别把别人的态度当作者的",
    humor: "作者写“他失败了三次”不等于作者觉得他不努力。态度题只认作者自己说的话，文中人物的情绪不能替作者表态。",
    keypoints: [
      "态度词三类：正面有 optimistic、supportive、approving；负面有 critical、skeptical、disappointed；中立有 objective、neutral、cautious",
      "答案出自作者的评价性词汇，不是文中某个人物的观点",
      "强态度词要谨慎：strongly、completely、absolutely 很少是正确答案，除非原文明确",
      "but、however 之后的评价往往才是真实态度",
      "科普说明文作者多为 neutral 或 objective；议论文多为 supportive 或 critical",
      "干扰项特征：把客观报道判成支持，把指出问题判成全盘否定"
    ],
    examTip: "高考怎么考：态度题常问 the author's attitude toward 或 How does the author feel about。做题先定位作者带感情色彩的形容词和副词，再看作者是否给出了改进建议（有建议通常不是彻底否定），不要凭全文话题自行猜测。",
    keywords: ["态度词", "作者观点", "中立", "转折后评价", "过度解读"]
  },
  {
    id: "e-seven",
    title: "七选五衔接",
    era: "七选五",
    span: "七选五5题，每题2.5分，共12.5分",
    lab: "",
    color: "#7bd389",
    brief: "看空格前后句的逻辑和指代，补上缺的那一环",
    humor: "七选五像给断了的桥补桥板：不是挑最漂亮的那块，是挑长短和两头接口都对得上的那块。",
    keypoints: [
      "先看空格在段首、段中还是段末：段首多为过渡或主题句，段末多为总结句",
      "指代线索：this、that、they、such、the same 往往回指前句的名词",
      "逻辑连接：but、however 表转折，so、therefore 表因果，also、besides 表补充，first、then 表顺序",
      "原词复现：选项里的关键词与空格前后句的词重复或同义替换，多半就是它",
      "结构对称：并列结构中前后句式一致、时态一致，选项要和上下文长得一样",
      "两空相连的题，先做完有把握的那一空，剩下的自然排除"
    ],
    examTip: "高考怎么考：给一篇缺5个句子的短文，从7个选项中选5个，多余2个是干扰项。做题先通读全文掌握大意，再逐空比对前后句的指代、逻辑和词汇复现；最后把选好的句子代回读一遍，看段意是否连贯。",
    keywords: ["段首段末", "指代线索", "逻辑连接", "原词复现", "多余选项"]
  },
  {
    id: "e-cloze",
    title: "完形填空上下文逻辑",
    era: "完形填空",
    span: "完形填空15题，每题1分，共15分",
    lab: "",
    color: "#f2a65a",
    brief: "先读懂故事再填空，答案藏在上下文里",
    humor: "完形填空是全文版的连连看：这一句缺的词，可能要翻到下一段才给你提示。硬蒙的选项，多半是给别人的答案。",
    keypoints: [
      "首句不设空：先读首句确定话题、人物和情感基调",
      "逻辑关系词分类：转折有 but、however、although；因果有 so、therefore、because；还有让步、并列、递进",
      "上下文复现：前后文常出现原词、同义词或反义词，答案往往藏在另一句里",
      "情感线：记叙文看主人公态度变化，选项要与情感走向一致",
      "固定搭配：动词加介词、形容词加介词、动词加名词是高频考点",
      "先易后难：把有把握的先填上，文章读通后难空的线索会自己浮出来"
    ],
    examTip: "高考怎么考：15个空以动词、名词、形容词、副词和连词为主，动词和形容词占比最高。做题先通读一遍再看选项，遇到拿不准的先标记；每填一空都要问：这个空和前后哪一句呼应？情感是往哪边走的？",
    keywords: ["首句不设空", "逻辑关系词", "上下文复现", "情感线", "固定搭配"]
  },
  {
    id: "e-gram-tense",
    title: "语法填空时态语态",
    era: "语法填空",
    span: "语法填空10题，每题1.5分，共15分；时态语态是必考点",
    lab: "tense",
    color: "#c96fdb",
    brief: "先找时间标志，再定语态，最后核对主谓一致",
    humor: "时态题像给句子定时间坐标：标志词说昨天，你写成将来，句子就会穿越。穿越剧好看，穿越句扣分。",
    keypoints: [
      "时间标志定基调：yesterday、last week 用一般过去时；since、for、so far、by now 用现在完成时；by the end of last year 用过去完成时；next week 用一般将来时",
      "主谓一致：第三人称单数、each、every、everyone、the number of 谓语用单数；a number of 谓语用复数",
      "就近原则：neither...nor、not only...but also、either...or 连接主语时，谓语与最近的主语一致",
      "语态判断：主语是动作承受者用被动（be 加过去分词）；be 加形容词是系表结构，不是被动",
      "进行时表将来：go、come、leave、start、arrive 等位移动词可用现在进行时表示将来",
      "情态动词加 have done：对过去情况的推测或虚拟，should have done 表示本该做而没做"
    ],
    examTip: "高考怎么考：语法填空常给一个动词让你填正确形式，句子里的时间状语和上下文时态就是钥匙。做题三步：先看时间标志和上下文时态定时，再看主语与动词的关系定态，最后核对主谓一致和拼写。",
    keywords: ["时间标志", "主谓一致", "就近原则", "被动语态", "完成时"]
  },
  {
    id: "e-gram-nonfinite",
    title: "语法填空非谓语动词",
    era: "语法填空",
    span: "语法填空10题中的动词变形；不定式、分词",
    lab: "",
    color: "#c96fdb",
    brief: "先判断是不是谓语，再按逻辑关系选形式",
    humor: "一个句子里只有一个谓语，剩下的动词都得改行：变 to do、变 doing 或变 done。变错了，句子就成精了。",
    keypoints: [
      "判定第一步：句中已有谓语，剩下的动词就要用非谓语",
      "to do 表目的、将来、结果；only to do 表示意外结果",
      "doing 表主动、进行、伴随；done 表被动、完成",
      "固定搭配：look forward to doing、be used to doing、pay attention to doing、devote oneself to doing、get used to doing",
      "动词后接什么：want、decide、hope、plan、manage 接 to do；enjoy、finish、mind、avoid、suggest、practice 接 doing",
      "逻辑主语要一致：非谓语的逻辑主语通常就是句子主语，不一致时用独立主格或 with 复合结构"
    ],
    examTip: "高考怎么考：语法填空中非谓语一般考1到2题，常见形式是给出动词原形让你填非谓语。做题先数句子里的谓语，再看这个动词与主语是主动还是被动关系，最后看有没有固定搭配或目的意味。",
    keywords: ["谓语判断", "to do", "doing", "done", "固定搭配", "逻辑主语"]
  },
  {
    id: "e-gram-clause",
    title: "语法填空从句与连接词",
    era: "语法填空",
    span: "语法填空10题；定语从句、名词性从句、状语从句",
    lab: "clause",
    color: "#c96fdb",
    brief: "先看从句缺什么，再决定用哪个连接词",
    humor: "选关系词像配钥匙：先看锁孔缺的是主语、宾语还是状语。缺什么补什么，别拿一把钥匙开所有门。",
    keypoints: [
      "定语从句：关系代词 who、which、that 代替先行词在从句中作主语或宾语；关系副词 where、when、why 在从句中作状语",
      "whose 表所属关系，修饰先行词；非限制性定语从句（逗号后）用 which 不用 that",
      "名词性从句：that 不作成分且无词义；whether 表是否；what 在从句中必须作成分",
      "状语从句：时间有 when、while、as soon as；条件有 if、unless；让步有 although、even if；原因有 because、since、as",
      "although、though 不与 but 连用；because 不与 so 连用；while 可表对比，意为然而",
      "特殊句式：强调句 It is...that...；倒装 Never did he...、Not only did...；虚拟 If I were、If I had known"
    ],
    examTip: "高考怎么考：常考1到2题连接词。做题先划出两个分句，判断是并列还是从句关系；定语从句看先行词和从句缺什么，名词性从句看从句缺什么成分，状语从句看前后逻辑。填完把整句读一遍，看意思是否通顺。",
    keywords: ["定语从句", "名词性从句", "状语从句", "关系词", "强调句"]
  },
  {
    id: "e-gram-word",
    title: "语法填空词性转换与冠词介词代词",
    era: "语法填空",
    span: "语法填空10题；词性转换、冠词、介词、代词",
    lab: "",
    color: "#c96fdb",
    brief: "看空格在句中作什么成分，再决定词性",
    humor: "词性转换就是给词换工装：站主语位穿名词，去修饰名词穿形容词，站动词旁边穿副词。穿错衣服，句子就别扭。",
    keypoints: [
      "成分定词性：作主语、宾语、表语用名词；修饰名词用形容词；修饰动词、形容词或全句用副词",
      "常见名词后缀：-tion、-ment、-ance、-ness、-ity；形容词后缀：-ful、-less、-ous、-able、-al、-ic",
      "形容词变副词：一般加 -ly；true 变 truly、possible 变 possibly 要去 e 加 y；happy 变 happily 要把 y 变 i 加 ly",
      "冠词：a、an 看读音不看字母，如 an hour、an honest man、a useful book；the 表特指、上文提过、序数词与最高级、乐器名称前",
      "介词：in、on、at 表时间和地点；搭配有 be good at、be proud of、in the way、on time、in time",
      "代词：it 可作形式主语或形式宾语；反身代词用于 enjoy oneself、teach oneself 这类固定搭配"
    ],
    examTip: "高考怎么考：语法填空里词性转换常考2题左右，冠词、介词、代词各可能考1题。做题先看空格前后：前面是形容词还是冠词，后面是名词还是动词；介词题注意固定搭配，冠词题先判断可数不可数、特指还是泛指。",
    keywords: ["成分定词性", "名词后缀", "副词变形", "冠词a与an", "介词搭配"]
  },
  {
    id: "e-write-applied",
    title: "应用文写作",
    era: "写作",
    span: "应用文写作1题，15分；书信、通知、投稿、报道",
    lab: "",
    color: "#e76f51",
    brief: "三段式加要点齐全加格式正确，稳拿基础分",
    humor: "应用文是带着清单写作文：题干给了几条信息，你就写几条。少写一条，阅卷老师就少给一份分，比少写一段还亏。",
    keypoints: [
      "三段式：开头点明目的，中段分点说明（To begin with、In addition、Last but not least），结尾表达期待或感谢",
      "格式：称呼顶格另起一行，正文分段，落款用 Yours sincerely（认识的人）或 Yours faithfully（不认识的人）",
      "要点必须齐全：时间、地点、人物、内容、原因，题干有的都要写到",
      "时态：说明现状用一般现在时，介绍安排用一般将来时，通知类常用被动语态",
      "词数按试卷要求（近年多为80词左右），把要点写满即可，不必硬凑",
      "语言适度升级：用一两个从句、非谓语或强调句提档次，但写错的复杂句不如写对的简单句"
    ],
    examTip: "高考怎么考：15分，先按内容要点和语言质量分档，再看衔接和词数。写作前把题干信息逐条列出打钩，写完对照检查有没有漏；信件类注意称呼、落款和署名，通知类注意时间地点的完整表达。",
    keywords: ["三段式", "要点齐全", "书信格式", "时态", "衔接词"]
  },
  {
    id: "e-write-continuation",
    title: "读后续写情节与情感",
    era: "写作",
    span: "读后续写1题，25分；续写词数150左右",
    lab: "",
    color: "#e76f51",
    brief: "接住段首句，回应原文伏笔，用描写撑起画面",
    humor: "续写不是重新开一局，是接着下完这盘棋：埋的伏笔你得接，受的伤你得治。主角要是突然学会分身术，阅卷老师也会跟着分身。",
    keypoints: [
      "读懂三件事：人物关系、冲突起因、情感变化；原文埋下的线索要在续写里回应",
      "段首句是硬约束：两个段首句必须原样放在续写段落开头，一字不改",
      "情节推进：按接住段首句、推进冲突、出现转折、解决问题走，结局要合理正向",
      "衔接自然：沿用原文的人物、物品、场景和时态，不要另起炉灶换主角",
      "描写方式：动作、神态、语言、心理四类交叉使用，少用 very happy、very sad 这类空词",
      "结尾点题：一句环境描写或情感收束，与原文主题呼应"
    ],
    examTip: "高考怎么考：25分，按情节合理、衔接自然、语言丰富、卷面词数分档。先把两个段首句抄在草稿上，再围绕它们列3到4个情节；每段保证有动作和心理描写，时态与原文保持一致，续写词数150左右。",
    keywords: ["段首句", "伏笔", "情节推进", "动作描写", "结尾点题"]
  },
  {
    id: "e-vocab",
    title: "高频词汇与熟词生义",
    era: "语言基础",
    span: "必修一至选择性必修四词汇；阅读、完形、续写通用",
    lab: "",
    color: "#d9a441",
    brief: "同一张脸有好几种身份，认词要认语境",
    humor: "背单词最气的不是不认识，是每个词都认识，合起来却不知道它在说谁。熟词生义就是英语界的熟人作案。",
    keypoints: [
      "熟词生义：last 持续、weather 平安度过、address 处理、fine 罚款、content 满足的、house 容纳",
      "一词多性：book a ticket 预订、water the flowers 浇水、run a shop 经营，都是名词变动词",
      "高频动词短语：look forward to、make up for、take into account、in terms of、set up、turn out",
      "易混词：affect 是动词，意为影响；effect 是名词，意为效果；adapt 适应或改编，adopt 采纳或收养",
      "易混词：raise 是及物动词，如举起、抚养、筹集；rise 是不及物动词，意为上升；lay 放置、下蛋，lie 躺、位于",
      "情感与评价形容词：grateful、relieved、anxious、embarrassed、determined、curious，是完形和续写的高频词"
    ],
    examTip: "高考怎么考：阅读里熟词生义常结合词义猜测题出现，完形和续写则直接考搭配与情感词。记词时按话题加搭配成串记，遇到熟悉的词先看它在句中作什么成分，再决定取哪个义项。",
    keywords: ["熟词生义", "一词多性", "动词短语", "易混词", "情感形容词"]
  },
  {
    id: "e-longsentence",
    title: "长难句拆分",
    era: "语言基础",
    span: "阅读、完形、语法填空中的长句",
    lab: "clause",
    color: "#d9a441",
    brief: "先抓主干，再剥修饰，句子自然变短",
    humor: "长难句像俄罗斯套娃：看着吓人，拆开就是几个小句子穿了大衣。找准主干，剩下的都是装饰品。",
    keypoints: [
      "第一步找谓语：确定句子有几个谓语动词，主干就是主语加谓语加宾语",
      "切分标志：逗号、破折号、括号，以及 that、which、who、where、when、and、but、because、although",
      "剥离修饰：介词短语、分词短语、定语从句、同位语可以先划掉不看",
      "插入语识别：逗号之间的成分常是补充说明，可先跳过",
      "并列对称：and、but、or 连接的成分结构对称，词性和时态要对得上",
      "生词先跳过：靠结构判断词性和成分，整句读完再回头猜词义"
    ],
    examTip: "高考怎么考：长难句主要出现在阅读C、D篇以及完形、语法填空中。做题时先划谓语动词和连接词，把句子切成几段；理解时先说主干，再补修饰成分，遇到两个以上从句先分清主从关系。",
    keywords: ["找谓语", "连接词", "剥离修饰", "插入语", "并列对称"]
  },
  {
    id: "e-wordbuild",
    title: "构词法",
    era: "语言基础",
    span: "构词法：派生、合成、转化",
    lab: "",
    color: "#d9a441",
    brief: "认准前后缀，生词也能猜个八九不离十",
    humor: "前缀是给词加的备注，后缀是给词换的工牌。学会看工牌，一串长得像亲戚的词就都能对上号。",
    keypoints: [
      "否定前缀：un-、in-、im-、dis-、mis-、non-；其他常见前缀：re- 再次、pre- 预先、over- 过度、under- 不足",
      "名词后缀：-tion、-ment、-ance、-ness、-ity、-er、-ist；形容词后缀：-ful、-less、-ous、-able、-al、-ic、-ive",
      "副词后缀：-ly 一般直接加；true 变 truly、possible 变 possibly 要去 e 加 y；happy 变 happily 要把 y 变 i",
      "转化：不换形式换词性，如 empty 作动词清空、water 作动词浇水、clean 作动词打扫",
      "合成：weekend、blackboard、overcome、hard-working、well-known",
      "特殊变化：health 变 healthy、value 变 valuable、convenience 变 convenient、patient 变 patience、invent 变 invention"
    ],
    examTip: "高考怎么考：语法填空的词性转换题和阅读的词义猜测题都靠它。做题先看空格需要什么词性，再看提示词能加哪个后缀；遇到生词先拆前后缀，往往能猜出大致方向。",
    keywords: ["前缀", "后缀", "派生", "转化", "合成"]
  },
  {
    id: "e-sentence-pattern",
    title: "写作常用句型",
    era: "写作",
    span: "应用文与读后续写常用句型",
    lab: "",
    color: "#e76f51",
    brief: "背熟几个万能句型，考场直接往上套",
    humor: "句型是写作的预制菜：平时备好料，考场加热就行。备十句不如用熟三句，写对的句子才叫句型。",
    keypoints: [
      "开头：I am writing to invite you to... / On behalf of our school, I'd like to... / I'm writing to tell you something about...",
      "过渡：To begin with、In addition、What's more、Besides、Last but not least",
      "强调与倒装：It is ... that ...；Not only did he..., but he also...",
      "非谓语作状语：Seeing the notice, I couldn't wait to...；Encouraged by my teacher, I decided to...",
      "从句：The activity, which will be held in our school hall, is aimed at...；What impressed me most was that...",
      "结尾：Looking forward to your early reply. / I would appreciate it if you could... / I'm sure you will have a good time."
    ],
    examTip: "高考怎么考：应用文和续写都按语言质量给分。每篇用两三个句型就够，重点是用对：时态一致、主谓一致、非谓语逻辑主语正确。写作前先在草稿上写好想用的句型骨架，再往里填内容。",
    keywords: ["开头句型", "过渡词", "强调句", "非谓语作状语", "结尾句型"]
  }
];
