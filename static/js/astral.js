// ==================== 澄空物语 · 里世界专属交互与氛围模块 ====================

const scenes = [
    {
        file: 'venti.webp',
        name: '晴空风起',
        tone: 'wind',
        pos: '50% 35%',
        chip: '🌤 晴空风起',
        greeting: '微风吹过积云与草地，今天也适合听一首轻快的歌',
    },
    {
        file: 'VenTree.webp',
        name: '林间晚风',
        tone: 'tree',
        pos: '82% 55%',
        chip: '🌿 林间晚风',
        greeting: '坐在斑驳树影下抱琴歇一会儿，仿佛整个夏天都会慢下来',
    },
    {
        file: 'VenAndT.jpg',
        name: '高空晴岚',
        tone: 'breeze',
        pos: '48% 45%',
        chip: '☀ 高空晴岚',
        greeting: '向着微风与云海抬头，把自由和蝉鸣留在这个午后',
    },
    {
        file: 'Girl.webp',
        name: '黄昏吉他',
        tone: 'dusk',
        pos: '50% 35%',
        chip: '🌇 黄昏吉他',
        greeting: '晚霞把天空染成暖橘色，适合放一首温柔的日摇',
    },
];

const fallbackQuotes = [
    {
        text: '「只要抬头看，夏天的积云永远都在为我们留着一片晴空。」',
        en: 'Whenever you look up, the summer clouds are always keeping a piece of clear sky for us.',
        source: '—— 澄空手账',
    },
    {
        text: '「就算风把头发吹得乱糟糟，笑着跑过长堤的那一刻也很自由。」',
        en: 'Even if the wind messes up your hair, running past the embankment with a smile feels utterly free.',
        source: '—— 夏日随笔 · 《強風オールバック》',
    },
    {
        text: '「在海风吹过的午后，哪怕只是发呆，也像走进了一部老动画。」',
        en: 'On a breezy afternoon by the sea, even daydreaming feels like stepping into a classic anime.',
        source: '—— 午后歌单 · 《老人と海》',
    },
    {
        text: '「向着风起的地方走吧，迷路的时候反而会遇见最漂亮的风景。」',
        en: 'Walk toward where the wind rises; getting lost often leads you to the loveliest view.',
        source: '—— 蒙德微风笔记',
    },
    {
        text: '「如果今晚能看见萤火虫和流星，就把心愿悄悄寄给下一个夏天。」',
        en: 'If fireflies and shooting stars appear tonight, quietly send your wish to the next summer.',
        source: '—— 夏夜备忘',
    },
];

// ==================== 日系夏日风铃御神签池（50 条运势与多元曲目推荐） ====================

const OMIKUJI_POOL = [
    // ===== 大吉 (10) =====
    {
        id: 'daikichi-1',
        level: '大吉',
        tier: 'great',
        weight: 4,
        poem: '晴空万里无云，海风顺遂。今天做的决定大概率会带来意想不到的小惊喜。',
        good: '听一首元气 OP、出门散步',
        avoid: '犹豫太久错过好心情',
        song: '《アルカテイル》 — 鈴木このみ（《Summer Pockets》OP）',
    },
    {
        id: 'daikichi-2',
        level: '大吉',
        tier: 'great',
        weight: 4,
        poem: '灵感像盛夏的积云一样不断涌上来，无论是写代码、剪辑还是练琴都会格外顺手。',
        good: '开启一个拖延已久的小计划',
        avoid: '熬夜透支精力',
        song: '《スパークル》 — RADWIMPS（《你的名字。》插曲）',
    },
    {
        id: 'daikichi-3',
        level: '大吉',
        tier: 'great',
        weight: 4,
        poem: '今天有「好相遇」的征兆——可能是一部对胃口的冷门神番，或是一句恰好击中你的歌词。',
        good: '随机点开一部新番或新歌',
        avoid: '把好心情藏着不分享',
        song: '《青と夏》 — Mrs. GREEN APPLE',
    },
    {
        id: 'daikichi-4',
        level: '大吉',
        tier: 'great',
        weight: 4,
        poem: '风向正暖，烦恼会像汽水里的气泡一样「啵」地散开，留下一整天清透的轻快。',
        good: '买一杯喜欢的冷饮、抬头看云',
        avoid: '对自己太苛刻',
        song: '《星座になれたら》 — 結束バンド（《孤独摇滚！》）',
    },
    {
        id: 'daikichi-5',
        level: '大吉',
        tier: 'great',
        weight: 4,
        poem: '像午后突然放晴的盛夏骤雨后，空气干净得发光，今天特别适合迈出新的一步。',
        good: '尝试一件没做过的新鲜事',
        avoid: '被旧习惯困在原地',
        song: '《グランドエスケープ》 — RADWIMPS feat. 三浦透子（《天气之子》）',
    },
    {
        id: 'daikichi-6',
        level: '大吉',
        tier: 'great',
        weight: 4,
        poem: '连风都在替你加油的日子！卡壳已久的小问题，今天换个角度看说不定一眼就通。',
        good: '大胆试错、记录灵光一闪',
        avoid: '还没试就先说不行',
        song: '《光るなら》 — Goose house（《四月是你的谎言》OP）',
    },
    {
        id: 'daikichi-7',
        level: '大吉',
        tier: 'great',
        weight: 4,
        poem: '热烈的少年感满格的一天，哪怕只是日常小事，也能做出让眼睛发亮的节奏。',
        good: '听热血燃曲、约朋友开黑',
        avoid: '一直闷在屋里不动',
        song: '《イマジネーション》 — SPYAIR（《排球少年！！》OP）',
    },
    {
        id: 'daikichi-8',
        level: '大吉',
        tier: 'great',
        weight: 4,
        poem: '今晚的晚霞和夜风格外偏爱认真生活的人，记得在日落前留十分钟给自己。',
        good: '看夕阳、把歌单调大一格',
        avoid: '被琐事吞掉整个傍晚',
        song: '《DREAM SOLISTER》 — TRUE（《吹响！上低音号》OP）',
    },
    {
        id: 'daikichi-9',
        level: '大吉',
        tier: 'great',
        weight: 4,
        poem: '好运正在敲门，也许是一条期待已久的消息，也许是一顿超出预期美味的晚饭。',
        good: '吃顿想吃很久的美食',
        avoid: '敷衍自己的三餐',
        song: '《夜に駆ける》 — YOASOBI',
    },
    {
        id: 'daikichi-10',
        level: '大吉',
        tier: 'great',
        weight: 4,
        poem: '自由的风吹过蒙德的高崖，今天无论去哪里，都能遇见让你嘴角上扬的风景。',
        good: '背上相机或耳机随便逛逛',
        avoid: '把时间全耗在刷焦虑信息上',
        song: '《ただ君に晴れ》 — ヨルシカ',
    },
    // ===== 中吉 (11) =====
    {
        id: 'chukichi-1',
        level: '中吉',
        tier: 'good',
        weight: 5,
        poem: '平平稳稳里藏着小确幸，把眼前的事一件件做完，傍晚会有很舒服的成就感。',
        good: '整理歌单、给老朋友发条消息',
        avoid: '同时开太多线程分心',
        song: '《君の知らない物語》 — supercell（《化物语》ED）',
    },
    {
        id: 'chukichi-2',
        level: '中吉',
        tier: 'good',
        weight: 5,
        poem: '傍晚的晚霞会格外温柔，适合把节奏放慢半拍，给耳朵放个假。',
        good: '单曲循环日摇、傍晚散步',
        avoid: '和无关紧要的小事较劲',
        song: '《打上花火》 — DAOKO × 米津玄師',
    },
    {
        id: 'chukichi-3',
        level: '中吉',
        tier: 'good',
        weight: 5,
        poem: '今天手气和专注度都在线，无论是打一局游戏还是补几集番，体验都会很流畅。',
        good: '补一集收藏很久的番剧',
        avoid: '边看番边被剧透',
        song: '《勇者》 — YOASOBI（《葬送的芙莉莲》OP）',
    },
    {
        id: 'chukichi-4',
        level: '中吉',
        tier: 'good',
        weight: 5,
        poem: '清风拂面，适合收拾桌面或翻翻旧相册，说不定会翻出让你会心一笑的回忆。',
        good: '拍一张今天的天空',
        avoid: '忘记喝水',
        song: '《春泥棒》 — ヨルシカ',
    },
    {
        id: 'chukichi-5',
        level: '中吉',
        tier: 'good',
        weight: 5,
        poem: '有一股温柔而笃定的力量托着你，适合把心里想说的话写成一封信或一段文字。',
        good: '写几行随笔、给同好留言',
        avoid: '把想说的话一直憋在心里',
        song: '《Sincerely》 — TRUE（《紫罗兰永恒花园》OP）',
    },
    {
        id: 'chukichi-6',
        level: '中吉',
        tier: 'good',
        weight: 5,
        poem: '午后茶歇时间运势极佳！来点甜食配一首轻快的社团乐队曲，心情立刻满电。',
        good: '喝下午茶、练两段吉他和弦',
        avoid: '饿着肚子硬扛',
        song: '《Don\'t say "lazy"》 — 放課後ティータイム（《轻音少女》ED）',
    },
    {
        id: 'chukichi-7',
        level: '中吉',
        tier: 'good',
        weight: 5,
        poem: '今天适合保持好奇心，哪怕是一个微小的日常细节，顺藤摸瓜也能找到好玩的故事。',
        good: '探索新工具、逛逛冷门歌单',
        avoid: '敷衍略过眼前的小灵感',
        song: '《優しさの理由》 — ChouCho（《冰菓》OP）',
    },
    {
        id: 'chukichi-8',
        level: '中吉',
        tier: 'good',
        weight: 5,
        poem: '人际与同好交流运很不错，主动和聊得来的朋友搭句话，容易收获愉快的话题。',
        good: '安利喜欢的作品、分享歌单',
        avoid: '过度脑补别人的想法',
        song: '《ミックスナッツ》 — Official髭男dism（《间谍过家家》OP）',
    },
    {
        id: 'chukichi-9',
        level: '中吉',
        tier: 'good',
        weight: 5,
        poem: '节奏明快的一天，像夏夜街头闪着微光的自动贩卖机，随时都能取出一份清爽。',
        good: '快走散步、听节奏感强的曲子',
        avoid: '原地纠结小失误',
        song: '《廻廻奇譚》 — Eve',
    },
    {
        id: 'chukichi-10',
        level: '中吉',
        tier: 'good',
        weight: 5,
        poem: '轻松愉快又不失巧思，今天很适合和朋友互相吐槽、分享最近看到的搞笑片段。',
        good: '看一部轻松恋爱或搞笑番',
        avoid: '把小事想得太严肃',
        song: '《ラブ・ドラマティック》 — 鈴木雅之（《辉夜大小姐想让我告白》OP）',
    },
    {
        id: 'chukichi-11',
        level: '中吉',
        tier: 'good',
        weight: 5,
        poem: '微风正好不燥不冷，今天适合把未完成的小目标推进一大截，然后痛快奖励自己。',
        good: '专注 40 分钟后彻底放松',
        avoid: '边休息边内疚',
        song: '《きらり》 — 藤井風',
    },
    // ===== 小吉 (10) =====
    {
        id: 'shokichi-1',
        level: '小吉',
        tier: 'mild',
        weight: 5,
        poem: '虽然没有轰轰烈烈的大事，但微风、好歌和一杯热茶就足够把今天过得闪闪发光。',
        good: '戴上耳机放空十分钟',
        avoid: '和别人盲目比较节奏',
        song: '《secret base ～君がくれたもの～》 — 茅野愛衣等（《未闻花名》）',
    },
    {
        id: 'shokichi-2',
        level: '小吉',
        tier: 'mild',
        weight: 5,
        poem: '小小的努力正在悄悄发芽，别急着要结果，明天回头看会发现自己已经走了很远。',
        good: '随手记下一句灵感或台词',
        avoid: '临睡前刷太久焦虑消息',
        song: '《怪獣の花唄》 — Vaundy',
    },
    {
        id: 'shokichi-3',
        level: '小吉',
        tier: 'mild',
        weight: 5,
        poem: '适合重温一部早就看过但依然喜欢的老作品，熟悉的故事总能让人重新充满电。',
        good: '重温心头好、吃点甜食',
        avoid: '勉强自己社交',
        song: '《だんご大家族》 — 茶太（《CLANNAD》ED）',
    },
    {
        id: 'shokichi-4',
        level: '小吉',
        tier: 'mild',
        weight: 5,
        poem: '出门如果迎面吹来一阵大风，别恼，那是夏天在催你笑着往前跑呢。',
        good: '轻装出行、哼一段副歌',
        avoid: '穿太闷的衣服',
        song: '《強風オールバック》 — ゆこぴ feat. 歌愛ユキ',
    },
    {
        id: 'shokichi-5',
        level: '小吉',
        tier: 'mild',
        weight: 5,
        poem: '像商店街飘来团子香味的傍晚，平凡却暖洋洋的，幸福往往藏在最普通的瞬间里。',
        good: '去买份路边小吃、散步回家',
        avoid: '赶路时忘记看看周围',
        song: '《ドラマチックマーケットライド》 — 北白川たまこ（《玉子市场》OP）',
    },
    {
        id: 'shokichi-6',
        level: '小吉',
        tier: 'mild',
        weight: 5,
        poem: '独自待着也能非常惬意的一天，泡杯热可可或冰美式，享受只属于自己的安静角落。',
        good: '一个人安安静静看番或听歌',
        avoid: '被无意义的吵闹打扰',
        song: '《SHINY DAYS》 — 亜咲花（《摇曳露营△》OP）',
    },
    {
        id: 'shokichi-7',
        level: '小吉',
        tier: 'mild',
        weight: 5,
        poem: '心里某个纠结的小结今天会慢慢松开，试着对人、也对自己多一点点温柔。',
        good: '听舒缓的钢琴曲、深呼吸',
        avoid: '翻旧账折磨自己',
        song: '《恋をしたのは》 — aiko（《声之形》主题曲）',
    },
    {
        id: 'shokichi-8',
        level: '小吉',
        tier: 'mild',
        weight: 5,
        poem: '傍晚的电车窗外像动画分镜一样好看，哪怕只是发呆，思绪也会飘去很温柔的地方。',
        good: '看看窗外云层变化',
        avoid: '把日程塞得密不透风',
        song: '《不可思議のカルテ》 — 桜島麻衣等（《青春猪头少年》ED）',
    },
    {
        id: 'shokichi-9',
        level: '小吉',
        tier: 'mild',
        weight: 5,
        poem: '有点怀旧但很轻盈的心情，适合重新翻开以前收藏的老歌单，找回当初的感动。',
        good: '重听三年前最爱的歌',
        avoid: '忽略身体发出的疲惫信号',
        song: '《シンデレラボーイ》 — Saucy Dog',
    },
    {
        id: 'shokichi-10',
        level: '小吉',
        tier: 'mild',
        weight: 5,
        poem: '像在林间小路偶遇一只晒太阳的橘猫，不用刻意寻找，轻松的好运气会自己靠近。',
        good: '多笑一笑、留点空白时间',
        avoid: '急急忙忙丢三落四',
        song: '《風のとおり道》 — 久石譲（《龙猫》）',
    },
    // ===== 吉 (8) =====
    {
        id: 'kichi-1',
        level: '吉',
        tier: 'calm',
        weight: 5,
        poem: '像午后图书馆窗边的一缕光，安静、克制、踏实，适合沉淀下来做自己喜欢的事。',
        good: '看几页书、练一会儿乐器',
        avoid: '心浮气躁',
        song: '《晴る》 — ヨルシカ（《葬送的芙莉莲》OP2）',
    },
    {
        id: 'kichi-2',
        level: '吉',
        tier: 'calm',
        weight: 5,
        poem: '风平浪静的日常本身就是礼物，按自己的步调慢慢来就很好。',
        good: '早点休息、泡杯清茶',
        avoid: '给自己排满日程',
        song: '《夏影》 — 麻枝准 / Lia（《AIR》）',
    },
    {
        id: 'kichi-3',
        level: '吉',
        tier: 'calm',
        weight: 5,
        poem: '今天适合当一个自由的观察者，路边的小猫、云的形状和傍晚的风都在向你打招呼。',
        good: '散步观察街景',
        avoid: '一直低头赶路',
        song: '《Mela!》 — 緑黄色社会',
    },
    {
        id: 'kichi-4',
        level: '吉',
        tier: 'calm',
        weight: 5,
        poem: '像山间飘过的一缕凉风，心思澄明而安静，很适合做需要耐心的精细活。',
        good: '剪一小段视频、整理收藏夹',
        avoid: '三分钟热度中途放弃',
        song: '《The Sore Feet Song》 — Ally Kerr（《虫师》OP）',
    },
    {
        id: 'kichi-5',
        level: '吉',
        tier: 'calm',
        weight: 5,
        poem: '温柔的羁绊就在身边，哪怕相隔很远，想起某些人或故事心里还是暖融融的。',
        good: '给在乎的人点个赞或留句话',
        avoid: '把关心咽回肚子里',
        song: '《一斉の声》 — 喜多修平（《夏目友人帐》OP）',
    },
    {
        id: 'kichi-6',
        level: '吉',
        tier: 'calm',
        weight: 5,
        poem: '哪怕天空飘一点小雨也没关系，雨声配着轻柔的吉他声反而有种电影般的安静。',
        good: '听雨声白噪音或抒情日系单曲',
        avoid: '因为天气影响心情',
        song: '《Rain》 — 秦基博（《言叶之庭》ED）',
    },
    {
        id: 'kichi-7',
        level: '吉',
        tier: 'calm',
        weight: 5,
        poem: '风会带着你去到该去的地方，不用把未来每一公里都算清，先走好今天这一小段。',
        good: '做一件顺手就能完成的小事',
        avoid: '过度担忧下个月的事',
        song: '《海の見える街》 — 久石譲（《魔女宅急便》）',
    },
    {
        id: 'kichi-8',
        level: '吉',
        tier: 'calm',
        weight: 5,
        poem: '夜晚的微风最适合配一首淡淡的抒情歌，把一天的思绪轻轻折好放进口袋。',
        good: '睡前听歌拉伸、早点关灯',
        avoid: '深夜越想越多睡不着',
        song: '《One more time, One more chance》 — 山崎まさよし（《秒速五厘米》）',
    },
    // ===== 末吉 (5) =====
    {
        id: 'suekichi-1',
        level: '末吉',
        tier: 'soft',
        weight: 4,
        poem: '前半段或许有点平淡甚至小小卡壳，但越往后越顺，好戏常常藏在傍晚之后。',
        good: '先做最简单的一件小事',
        avoid: '一开始就失去耐心',
        song: '《秒針を噛む》 — ずっと真夜中でいいのに。',
    },
    {
        id: 'suekichi-2',
        level: '末吉',
        tier: 'soft',
        weight: 4,
        poem: '云层有点厚，但云的背面一直在发光。稳住节奏，属于你的顺风很快就会吹来。',
        good: '吃顿热乎的好饭',
        avoid: '急于求成',
        song: '《Brave Shine》 — Aimer（《Fate/stay night [UBW]》OP2）',
    },
    {
        id: 'suekichi-3',
        level: '末吉',
        tier: 'soft',
        weight: 4,
        poem: '世界线正在悄悄微调！看似绕了一点远路，其实正躲开了一个原本会踩的小坑。',
        good: '保存进度、多备份一份',
        avoid: '临时抱佛脚',
        song: '《Hacking to the Gate》 — いとうかなこ（《命运石之门》OP）',
    },
    {
        id: 'suekichi-4',
        level: '末吉',
        tier: 'soft',
        weight: 4,
        poem: '今天是蓄力待发的回合，不用强迫自己立刻冲刺，攒够能量明天会飞得更高。',
        good: '列一张轻量化清单、慢慢勾选',
        avoid: '一口气给自己定太高标准',
        song: '《again》 — YUI（《钢之炼金术师 FA》OP1）',
    },
    {
        id: 'suekichi-5',
        level: '末吉',
        tier: 'soft',
        weight: 4,
        poem: '偶有一点小逆风，但逆风起飞的风筝反而飞得稳，别小看自己的韧性。',
        good: '听一首鼓舞人心的摇滚',
        avoid: '因为一点小挫折否定自己',
        song: '《カワキヲアメク》 — 美波',
    },
    // ===== 小凶 / 凶（6 条坏签：自带温柔治愈安慰语 + 可系走重抽一次好运签） =====
    {
        id: 'shokyo-1',
        level: '小凶',
        tier: 'bad',
        isBad: true,
        weight: 4,
        poem: '今天风向有点调皮，可能会遇到一点小插曲或效率不太高的时刻。',
        comfort: '别担心，偶尔阴天只是天空想让你理直气壮地摸一会儿鱼。把这张坏签系在风铃下，让海风替你吹散小霉运吧！',
        good: '放过自己、喝杯喜欢的饮料',
        avoid: '和卡住的难题死磕到底',
        song: '《Summer》 — 久石譲（《菊次郎的夏天》）',
    },
    {
        id: 'shokyo-2',
        level: '小凶',
        tier: 'bad',
        isBad: true,
        weight: 4,
        poem: '精力槽今天好像掉得比平时快了一点，容易觉得累或提不起劲。',
        comfort: '你已经很努力啦，不是每天都要满格运转的。把这张坏签系在这里，换一张好运签，今晚好好睡一觉吧 ✦',
        good: '听首安静的治愈曲、早睡',
        avoid: '内耗自责',
        song: '《老人と海》 — ヨルシカ',
    },
    {
        id: 'shokyo-3',
        level: '小凶',
        tier: 'bad',
        isBad: true,
        weight: 3,
        poem: '计划可能会被一点突如其来的小事打乱，节奏稍微有点磕磕绊绊。',
        comfort: '计划赶不上变化的时候，不如顺势给自己放半小时假！系走这张小雨签，好运很快就会追上来。',
        good: '深呼吸三次、切换一件轻松的事',
        avoid: '在烦躁时做重要决定',
        song: '《夏夕空》 — 中孝介（《夏目友人帐》ED）',
    },
    {
        id: 'shokyo-4',
        level: '小凶',
        tier: 'bad',
        isBad: true,
        weight: 3,
        poem: '今天容易想太多或者有点小低落，看什么都觉得隔着一层雾。',
        comfort: '情绪有潮起潮落是很正常的事，你不需要立刻振作起来。先听首温柔的歌，再把这张签系在风铃下重抽一张吧。',
        good: '洗个热水澡、窝在舒服的地方',
        avoid: '一个人硬扛坏情绪',
        song: '《六等星の夜》 — Aimer（《未来都市 NO.6》ED）',
    },
    {
        id: 'kyo-1',
        level: '凶',
        tier: 'bad',
        isBad: true,
        weight: 3,
        poem: '糟糕，摸到了一张藏在签筒最角落的小雨签，今天可能会有点小波折。',
        comfort: '按照夏日神社的传统，坏签是要系在树枝与风铃下留给风带走的！点下方按钮把它系走，把好运重新抽回来吧。',
        good: '买点好吃的犒劳自己',
        avoid: '把坏情绪留到明天',
        song: '《テルーの唄》 — 手嶌葵（《地海战记》）',
    },
    {
        id: 'kyo-2',
        level: '凶',
        tier: 'bad',
        isBad: true,
        weight: 2,
        poem: '签筒里唯一藏着乌云的那张被你抽中了——说明坏运气已经提前在这里用光啦！',
        comfort: '坏签被抽出来就等于「厄运清空」，接下来的日子只会越来越顺！快把它系在风铃下，重新抽一张闪闪发光的好签吧 ✦',
        good: '吃顿喜欢的慰劳餐、早点休息',
        avoid: '怀疑自己不够好运',
        song: '《Merry Christmas Mr. Lawrence》 — 坂本龍一',
    },
];

function readArchive(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback;
    } catch {
        return fallback;
    }
}

function saveArchive(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // Keep the current session usable when browser storage is disabled.
    }
}

const savedScene = readArchive('zzzAgentSkin', 0);
let sceneIndex = Number.isInteger(savedScene) && scenes[savedScene] ? savedScene : 0;

function recordArchiveVisit() {
    document.body.dataset.scene = scenes[sceneIndex].tone;
    syncSummerAtmosphere();
}

function syncSummerAtmosphere() {
    const container = document.getElementById('acg-particles');
    if (!container) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.body.classList.contains('acg-mode') || prefersReduced) {
        container.replaceChildren();
        return;
    }

    const isDark = document.body.classList.contains('dark-mode');
    const frag = document.createDocumentFragment();

    if (isDark) {
        for (let i = 0; i < 14; i++) {
            const dot = document.createElement('span');
            dot.className = 'summer-firefly';
            dot.style.left = `${(i * 7.3 + Math.random() * 5) % 96 + 2}%`;
            dot.style.top = `${12 + Math.random() * 78}%`;
            dot.style.animationDelay = `${(Math.random() * 6).toFixed(2)}s`;
            dot.style.animationDuration = `${(5.5 + Math.random() * 4.5).toFixed(2)}s`;
            dot.style.setProperty('--size', `${4 + Math.random() * 4}px`);
            frag.appendChild(dot);
        }
        for (let i = 0; i < 2; i++) {
            const star = document.createElement('span');
            star.className = 'summer-meteor';
            star.style.top = `${8 + i * 22 + Math.random() * 10}%`;
            star.style.left = `${45 + i * 25}%`;
            star.style.animationDelay = `${i * 7 + 2}s`;
            frag.appendChild(star);
        }
    } else {
        for (let i = 0; i < 12; i++) {
            const mote = document.createElement('span');
            mote.className = 'summer-breeze-mote';
            mote.style.left = `${(i * 8.4 + Math.random() * 6) % 94 + 3}%`;
            mote.style.top = `${6 + Math.random() * 65}%`;
            mote.style.animationDelay = `${(Math.random() * 7).toFixed(2)}s`;
            mote.style.animationDuration = `${(8 + Math.random() * 6).toFixed(2)}s`;
            mote.style.setProperty('--size', `${5 + Math.random() * 6}px`);
            frag.appendChild(mote);
        }
    }

    container.replaceChildren(frag);
}

let atmosphereBound = false;
function bindAtmosphereEvents() {
    if (atmosphereBound) return;
    atmosphereBound = true;
    window.addEventListener('acgmodechange', syncSummerAtmosphere);
    window.addEventListener('thememodechange', syncSummerAtmosphere);
}

function getTodayKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

// ==================== 每日双语动漫摘录（Hitokoto + MyMemory 英文译文 + 按日缓存） ====================

function initDailyQuote() {
    const dailyText = document.getElementById('daily-quote-text');
    const dailyEn = document.getElementById('daily-quote-en');
    const dailySource = document.getElementById('daily-quote-source');
    const shuffleBtn = document.getElementById('quote-shuffle-btn');
    if (!dailyText || !dailySource) return;

    const CACHE_KEY = 'moyuDailyQuote_v2';
    const today = getTodayKey();
    let fallbackIdx = Number(today.replace(/-/g, '')) % fallbackQuotes.length;
    let fetching = false;

    const fetchWithTimeout = async (url, options = {}, timeoutMs = 4500) => {
        const controller = typeof AbortController === 'function' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
        try {
            return await fetch(url, controller ? { ...options, signal: controller.signal } : options);
        } finally {
            if (timer) clearTimeout(timer);
        }
    };

    const renderQuote = (text, en, source) => {
        dailyText.textContent = text;
        if (dailyEn) {
            dailyEn.textContent = en || '';
            dailyEn.hidden = !en;
        }
        dailySource.textContent = source || '';
    };

    const translateToEnglish = async (zhText) => {
        try {
            const clean = zhText.replace(/^[「『"“]+|[」』"”]+$/g, '').trim();
            if (!clean) return '';
            const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=zh-CN|en`;
            const resp = await fetchWithTimeout(url, {}, 4000);
            if (!resp.ok) return '';
            const data = await resp.json();
            const translated = String(data?.responseData?.translatedText || '').trim();
            if (!translated || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(translated)) return '';
            return translated;
        } catch {
            return '';
        }
    };

    const fetchDailyQuote = async (forceRefresh = false) => {
        if (fetching) return;
        const cached = readArchive(CACHE_KEY, null);
        if (!forceRefresh && cached && cached.date === today && cached.text) {
            renderQuote(cached.text, cached.en || '', cached.source || '');
            return;
        }

        fetching = true;
        if (shuffleBtn) shuffleBtn.disabled = true;
        try {
            const resp = await fetchWithTimeout('https://v1.hitokoto.cn/?c=a&c=b&encode=json', { cache: 'no-store' }, 4500);
            if (!resp.ok) throw new Error('HTTP ' + resp.status);
            const data = await resp.json();
            const raw = String(data?.hitokoto || '').trim();
            if (!raw) throw new Error('Empty quote');
            const text = /^「/.test(raw) ? raw : `「${raw}」`;
            const parts = [data.from ? `《${data.from}》` : '', data.from_who || ''].filter(Boolean);
            const source = parts.length ? `—— ${parts.join(' · ')}` : '—— 一言 · 动漫摘录';

            // 先立刻渲染中文，再异步补上英文翻译并持久化
            renderQuote(text, '', source);
            const en = await translateToEnglish(raw);
            renderQuote(text, en, source);
            saveArchive(CACHE_KEY, { date: today, text, en, source });
        } catch {
            const item = fallbackQuotes[fallbackIdx % fallbackQuotes.length];
            fallbackIdx = (fallbackIdx + 1) % fallbackQuotes.length;
            renderQuote(item.text, item.en, item.source);
        } finally {
            fetching = false;
            if (shuffleBtn) shuffleBtn.disabled = false;
        }
    };

    if (shuffleBtn) {
        shuffleBtn.addEventListener('click', () => fetchDailyQuote(true));
    }

    fetchDailyQuote();
}

// ==================== 玻璃风铃合成音效（Web Audio API · 零外部音频依赖） ====================

let chimeAudioCtx = null;
function playWindChimeSound(variant = 'normal') {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!chimeAudioCtx) chimeAudioCtx = new AudioCtx();
        if (chimeAudioCtx.state === 'suspended') chimeAudioCtx.resume();

        const now = chimeAudioCtx.currentTime;
        const notes = variant === 'reroll'
            ? [
                { freq: 1568, delay: 0.0, dur: 1.4, vol: 0.14 },   // G6
                { freq: 1975.5, delay: 0.13, dur: 1.5, vol: 0.13 }, // B6
                { freq: 2349.3, delay: 0.27, dur: 1.7, vol: 0.15 }, // D7
                { freq: 3136, delay: 0.42, dur: 1.9, vol: 0.11 },   // G7
            ]
            : variant === 'bad'
            ? [
                { freq: 1318.5, delay: 0.0, dur: 1.3, vol: 0.12 },  // E6
                { freq: 1174.7, delay: 0.22, dur: 1.5, vol: 0.11 }, // D6
                { freq: 1568, delay: 0.46, dur: 1.5, vol: 0.09 },   // G6
            ]
            : [
                { freq: 1760, delay: 0.0, dur: 1.5, vol: 0.14 },    // A6
                { freq: 2093, delay: 0.16, dur: 1.6, vol: 0.13 },   // C7
                { freq: 2637, delay: 0.34, dur: 1.8, vol: 0.12 },   // E7
            ];

        for (const n of notes) {
            const start = now + n.delay;
            // 玻璃风铃基音 + 两个清亮非谐泛音
            const partials = [
                { mult: 1.0, gain: n.vol, decay: n.dur },
                { mult: 2.756, gain: n.vol * 0.34, decay: n.dur * 0.55 },
                { mult: 5.404, gain: n.vol * 0.12, decay: n.dur * 0.28 },
            ];
            for (const p of partials) {
                const osc = chimeAudioCtx.createOscillator();
                const g = chimeAudioCtx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(n.freq * p.mult, start);
                g.gain.setValueAtTime(0.0001, start);
                g.gain.exponentialRampToValueAtTime(p.gain, start + 0.012);
                g.gain.exponentialRampToValueAtTime(0.0001, start + p.decay);
                osc.connect(g);
                g.connect(chimeAudioCtx.destination);
                osc.start(start);
                osc.stop(start + p.decay + 0.05);
            }
        }
    } catch {
        // Ignore Web Audio failures on restricted environments.
    }
}

// ==================== 夏日风铃御神签（每人每天限一次 + 坏签可系走重抽一次） ====================

function initWindChimeOmikuji() {
    const drawBtn = document.getElementById('zzz-gacha-btn');
    const rerollBtn = document.getElementById('omikuji-reroll-btn');
    const slipEl = document.getElementById('omikuji-slip');
    const metaEl = document.getElementById('omikuji-meta');
    const iconEl = document.getElementById('wind-chime-icon');
    const soundBtn = document.getElementById('chime-sound-btn');
    if (!drawBtn || !slipEl) return;

    const STORAGE_KEY = 'moyuOmikuji_v1';
    const SOUND_KEY = 'moyuChimeSound_v1';
    const today = getTodayKey();

    let soundEnabled = readArchive(SOUND_KEY, true) !== false;
    const syncSoundUI = () => {
        if (!soundBtn) return;
        soundBtn.setAttribute('aria-pressed', String(soundEnabled));
        soundBtn.innerHTML = soundEnabled
            ? '<i class="bi bi-volume-up"></i> <span>风铃声开</span>'
            : '<i class="bi bi-volume-mute"></i> <span>静音</span>';
    };
    syncSoundUI();

    if (soundBtn) {
        soundBtn.addEventListener('click', () => {
            soundEnabled = !soundEnabled;
            saveArchive(SOUND_KEY, soundEnabled);
            syncSoundUI();
            if (soundEnabled) playWindChimeSound('normal');
        });
    }

    const shakeChime = () => {
        if (!iconEl) return;
        iconEl.classList.remove('is-ringing');
        void iconEl.offsetWidth;
        iconEl.classList.add('is-ringing');
        setTimeout(() => iconEl.classList.remove('is-ringing'), 1100);
    };

    const pickWeighted = (list) => {
        const total = list.reduce((sum, item) => sum + (item.weight || 1), 0);
        let r = Math.random() * total;
        for (const item of list) {
            r -= item.weight || 1;
            if (r <= 0) return item;
        }
        return list[0];
    };

    const renderSlip = (fortune, state) => {
        const comfortBlock = fortune.comfort
            ? `<p class="omikuji-comfort">${fortune.comfort}</p>`
            : '';
        const tiedNote = state.rerolled
            ? `<div class="omikuji-tied-note">✦ 已将坏签系在风铃下随风吹散，这是为你重新求得的好运签</div>`
            : '';

        slipEl.innerHTML = `
            ${tiedNote}
            <div class="omikuji-rank-line">
                <span class="omikuji-seal is-${fortune.tier}">${fortune.level}</span>
                <span class="omikuji-date">${today} · 今日一签</span>
            </div>
            <p class="omikuji-poem">${fortune.poem}</p>
            ${comfortBlock}
            <div class="omikuji-tips">
                <span><strong>宜</strong> ${fortune.good}</span>
                <span><strong>忌</strong> ${fortune.avoid}</span>
            </div>
            <div class="omikuji-song">
                <i class="bi bi-music-note-beamed"></i>
                <span>今日推荐曲目：<strong>${fortune.song}</strong></span>
            </div>
        `;

        if (fortune.isBad && !state.rerolled) {
            drawBtn.disabled = true;
            drawBtn.innerHTML = '<i class="bi bi-check2"></i> <span>今日已抽签</span>';
            if (rerollBtn) rerollBtn.hidden = false;
            if (metaEl) metaEl.textContent = '抽到小雨签没关系，你可以点击上方按钮把坏签系走，再重抽一次好运签。';
        } else {
            drawBtn.disabled = true;
            drawBtn.innerHTML = '<i class="bi bi-check2-circle"></i> <span>今日已抽签 · 明日再来</span>';
            if (rerollBtn) rerollBtn.hidden = true;
            if (metaEl) metaEl.textContent = '今天的风铃签已为你保存，明天零点后可再次摇响风铃。';
        }
    };

    // 恢复今天的抽签记录（若有）
    const saved = readArchive(STORAGE_KEY, null);
    if (saved && saved.date === today) {
        const found = OMIKUJI_POOL.find((f) => f.id === saved.fortuneId);
        if (found) {
            renderSlip(found, saved);
        }
    } else if (metaEl) {
        metaEl.textContent = '每天仅可抽签一次；若抽到小凶/凶，可将坏签系在风铃下重新抽一次。';
    }

    drawBtn.addEventListener('click', () => {
        const current = readArchive(STORAGE_KEY, null);
        if (current && current.date === today) return;

        const fortune = pickWeighted(OMIKUJI_POOL);
        const state = { date: today, fortuneId: fortune.id, rerolled: false };
        saveArchive(STORAGE_KEY, state);

        shakeChime();
        if (soundEnabled) playWindChimeSound(fortune.isBad ? 'bad' : 'normal');
        renderSlip(fortune, state);
        if (!fortune.isBad && typeof triggerStardustShower === 'function') {
            triggerStardustShower('');
        }
    });

    if (rerollBtn) {
        rerollBtn.addEventListener('click', () => {
            const current = readArchive(STORAGE_KEY, null);
            if (!current || current.date !== today || current.rerolled) return;

            const goodPool = OMIKUJI_POOL.filter((f) => !f.isBad && f.tier !== 'soft');
            const fortune = pickWeighted(goodPool);
            const state = { date: today, fortuneId: fortune.id, rerolled: true };
            saveArchive(STORAGE_KEY, state);

            shakeChime();
            if (soundEnabled) playWindChimeSound('reroll');
            renderSlip(fortune, state);
            if (typeof triggerStardustShower === 'function') {
                triggerStardustShower('🎐 坏签已系在风铃下，愿好运随海风而来！');
            }
        });
    }
}

// ==================== 首页、筛选、B站统计与迷你播放器 ====================

function initArchiveHome() {
    const tabs = document.querySelectorAll('[data-zzz-tab]');
    const panes = document.querySelectorAll('[data-zzz-pane]');
    for (const tab of tabs) {
        tab.addEventListener('click', () => {
            tabs.forEach((item) => item.setAttribute('aria-pressed', String(item === tab)));
            panes.forEach((pane) => {
                pane.hidden = pane.dataset.zzzPane !== tab.dataset.zzzTab;
            });
        });
    }

    const art = document.getElementById('scene-art');
    const caption = document.getElementById('scene-name');
    const chipEl = document.getElementById('summer-time-chip');
    const greetingEl = document.getElementById('summer-time-greeting');

    function displayScene() {
        if (!isAcgMode() || !art) return;
        const scene = scenes[sceneIndex];
        document.body.dataset.scene = scene.tone;
        art.alt = scene.name;
        art.src = 'static/assets/img/' + scene.file;
        art.style.objectPosition = scene.pos || 'center';
        if (caption) caption.textContent = scene.name + '　' + (sceneIndex + 1) + ' / ' + scenes.length;
        if (chipEl) chipEl.textContent = scene.chip;
        if (greetingEl) greetingEl.textContent = scene.greeting;
    }

    document.querySelectorAll('[data-step]').forEach((button) => {
        button.addEventListener('click', () => {
            sceneIndex = (sceneIndex + Number(button.dataset.step) + scenes.length) % scenes.length;
            saveArchive('zzzAgentSkin', sceneIndex);
            displayScene();
        });
    });

    window.addEventListener('acgmodechange', displayScene);

    displayScene();
    initDailyQuote();
    syncSummerAtmosphere();
}

function initFilmFilters() {
    const filters = document.querySelectorAll('[data-filter]');
    const cards = document.querySelectorAll('.ticket-card');
    for (const filter of filters) {
        filter.addEventListener('click', () => {
            filters.forEach((item) => item.setAttribute('aria-pressed', String(item === filter)));
            const choice = filter.dataset.filter;
            cards.forEach((card) => {
                card.hidden = choice !== 'all' && !card.classList.contains(choice);
            });
        });
    }
}

function initBiliStats() {
    const fansEl = document.getElementById('bili-fans-count');
    const likesEl = document.getElementById('bili-likes-count');
    if (!fansEl && !likesEl) return;

    const CACHE_KEY = 'moyuBiliStats_v1';
    const cached = readArchive(CACHE_KEY, {});
    if (fansEl && cached.fans) fansEl.textContent = cached.fans;
    if (likesEl && cached.likes) likesEl.textContent = cached.likes;

    const fetchBadgeVal = async (url, label) => {
        const resp = await fetch(url);
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        const svg = await resp.text();
        const match = svg.match(new RegExp(`<title>${label}:\\s*([^<]+)</title>`, 'i'));
        const val = match ? match[1].trim() : '';
        if (!val || /invalid|error|not found|inaccessible/i.test(val)) return '';
        return val;
    };

    const fansUrl = 'https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fapi.bilibili.com%2Fx%2Frelation%2Fstat%3Fvmid%3D251781364&query=data.follower&label=fans';
    const likesUrl = 'https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fapi.bilibili.com%2Fx%2Fweb-interface%2Fcard%3Fmid%3D251781364&query=data.like_num&label=likes';

    Promise.allSettled([
        fetchBadgeVal(fansUrl, 'fans'),
        fetchBadgeVal(likesUrl, 'likes'),
    ]).then(([fansRes, likesRes]) => {
        const next = { ...cached };
        if (fansRes.status === 'fulfilled' && fansRes.value) {
            next.fans = fansRes.value;
            if (fansEl) fansEl.textContent = fansRes.value;
        }
        if (likesRes.status === 'fulfilled' && likesRes.value) {
            next.likes = likesRes.value;
            if (likesEl) likesEl.textContent = likesRes.value;
        }
        if (next.fans || next.likes) saveArchive(CACHE_KEY, next);
    });
}

function initMiniPlayer(audio, tracks, currentIndex) {
    const mini = document.getElementById('mini-player');
    const fold = document.getElementById('mini-fold');
    const controls = document.getElementById('mini-controls');
    const progress = document.getElementById('mini-seek');
    const volumes = document.querySelectorAll('#mini-volume, #deck-volume');
    if (!mini || !fold || !controls || !progress) return;
    const play = mini.querySelector('[data-deck="play"]');

    fold.addEventListener('click', () => {
        controls.hidden = !controls.hidden;
        fold.setAttribute('aria-expanded', String(!controls.hidden));
        fold.title = controls.hidden ? '展开播放器' : '收起播放器';
    });

    mini.querySelectorAll('[data-deck]').forEach((button) => {
        button.addEventListener('click', () => {
            const target = document.getElementById('deck-' + button.dataset.deck);
            if (target) target.click();
        });
    });

    // 只有新的播放事件可以重新打开，暂停或元数据事件不能撤销关闭。
    document.getElementById('mini-close').addEventListener('click', () => {
        mini.hidden = true;
        audio.pause();
    });
    audio.addEventListener('play', () => {
        if (!audio.paused && isAcgMode()) mini.hidden = false;
    });

    function updateMini() {
        const track = tracks[currentIndex()];
        if (!track) return;
        const titleEl = document.getElementById('mini-title');
        if (titleEl) titleEl.textContent = track.querySelector('.track-title').textContent;
        if (play) {
            play.textContent = audio.paused ? '▶' : 'Ⅱ';
            play.setAttribute('aria-label', audio.paused ? '播放' : '暂停');
        }
    }

    for (const event of ['play', 'pause', 'loadedmetadata']) {
        audio.addEventListener(event, updateMini);
    }
    audio.addEventListener('timeupdate', () => {
        progress.value = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
    });
    progress.addEventListener('input', () => {
        if (Number.isFinite(audio.duration)) {
            audio.currentTime = (audio.duration * progress.valueAsNumber) / 100;
        }
    });
    volumes.forEach((volume) => volume.addEventListener('input', () => {
        if (audio.muted) {
            const muteBtn = document.getElementById('deck-mute');
            if (muteBtn) muteBtn.click();
        }
        audio.volume = volume.valueAsNumber;
    }));
    audio.addEventListener('volumechange', () => {
        volumes.forEach((volume) => {
            volume.value = audio.muted ? 0 : audio.volume;
        });
    });
}

// ==================== 影音页：相簿 & 歌单 ====================

function initAlbums() {
    const library = document.querySelector('#album-library');
    if (!library) return () => {};
    const albums = Array.from(library.content.querySelectorAll('section'));
    const browser = document.querySelector('#album-browser');
    const overview = document.querySelector('#culture-overview');

    function albumCard(album) {
        const link = document.createElement('a');
        link.href = '#anime/albums/' + album.id;
        const photos = album.querySelectorAll('img');
        const chosen = album.querySelector('img[data-cover]') || photos[0];
        if (chosen) {
            const wrap = document.createElement('div');
            wrap.className = 'album-thumb-wrap';
            const image = chosen.cloneNode();
            image.alt = '';
            image.loading = 'lazy';
            wrap.append(image);
            link.append(wrap);
        }
        const foot = document.createElement('div');
        foot.className = 'album-card-foot';
        const title = document.createElement('span');
        title.textContent = album.querySelector('h3').textContent;
        const count = document.createElement('span');
        count.className = 'album-card-count';
        count.textContent = `${photos.length} 张`;
        foot.append(title, count);
        link.append(foot);
        return link;
    }

    const preview = document.querySelector('#album-preview');
    if (preview) {
        preview.replaceChildren(...albums.slice(0, 2).map(albumCard));
    }

    return function showAlbums(open, id) {
        if (!overview || !browser) return;
        overview.hidden = open;
        browser.hidden = !open;
        if (!open) return;

        const album = albums.find((entry) => entry.id === id);
        const back = document.createElement('a');
        back.href = album ? '#anime/albums' : '#anime';
        back.textContent = album ? '← 全部相簿' : '← 夏日放映厅';

        const heading = document.createElement('h2');
        heading.textContent = album ? album.querySelector('h3').textContent : '全部相簿';

        const grid = document.createElement('div');
        grid.className = 'album-grid';

        if (album) {
            for (const photo of album.querySelectorAll('img')) {
                const button = document.createElement('button');
                button.type = 'button';
                button.dataset.photoZoom = '';
                button.setAttribute('aria-label', '放大图片：' + (photo.alt || '照片'));
                const clone = photo.cloneNode();
                clone.loading = 'lazy';
                button.append(clone);
                grid.append(button);
            }
        } else {
            grid.append(...albums.map(albumCard));
        }

        browser.replaceChildren(back, heading, grid);
    };
}

function initAudioPlayer() {
    const player = document.getElementById('culture-audio');
    if (!player) return;
    const deck = document.getElementById('music-deck');
    const status = document.getElementById('track-status');
    const playBtn = document.getElementById('deck-play');
    const prevBtn = document.getElementById('deck-prev');
    const nextBtn = document.getElementById('deck-next');
    const muteBtn = document.getElementById('deck-mute');
    const seekBar = document.getElementById('deck-seek');
    const curTimeEl = document.getElementById('deck-cur-time');
    const durTimeEl = document.getElementById('deck-dur-time');
    const buttons = Array.from(document.querySelectorAll('[data-track]'));
    if (!buttons.length) return;

    let activeIndex = -1;
    let isSeeking = false;

    const formatClock = (sec) => {
        if (!Number.isFinite(sec) || sec < 0) return '0:00';
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return `${m}:${String(s).padStart(2, '0')}`;
    };

    const updateProgressUI = (current, duration) => {
        const pct = duration > 0 ? Math.min(100, Math.max(0, (current / duration) * 100)) : 0;
        if (seekBar) {
            seekBar.value = String(pct);
            seekBar.style.setProperty('--progress', `${pct}%`);
        }
        if (curTimeEl) curTimeEl.textContent = formatClock(current);
        if (durTimeEl) durTimeEl.textContent = formatClock(duration);
    };

    const syncDeckState = (playing) => {
        if (deck) deck.classList.toggle('is-playing', playing);
        if (playBtn) {
            playBtn.textContent = playing ? 'Ⅱ' : '▶';
        }
        buttons.forEach((btn, idx) => {
            const isCurrent = idx === activeIndex;
            btn.classList.toggle('is-active', isCurrent);
            const icon = btn.querySelector('.track-play-icon');
            if (icon) icon.textContent = isCurrent && playing ? '❚❚' : '▶';
        });
    };

    const playTrackAt = (index) => {
        const safeIdx = ((index % buttons.length) + buttons.length) % buttons.length;
        const button = buttons[safeIdx];
        const titleEl = button.querySelector('.track-title');
        const trackName = titleEl ? titleEl.textContent : button.textContent.trim();

        activeIndex = safeIdx;
        if (player.getAttribute('src') !== button.dataset.track) {
            player.src = button.dataset.track;
            updateProgressUI(0, 0);
        }
        if (status) status.textContent = trackName;
        syncDeckState(true);
        player.play().catch((error) => {
            if (error.name !== 'AbortError') {
                syncDeckState(false);
                if (status) status.textContent = '播放受限，请再点一次播放键。';
            }
        });
    };

    player.addEventListener('play', () => syncDeckState(true));
    player.addEventListener('pause', () => syncDeckState(false));
    player.addEventListener('loadedmetadata', () => updateProgressUI(player.currentTime, player.duration));
    player.addEventListener('timeupdate', () => {
        if (!isSeeking) updateProgressUI(player.currentTime, player.duration);
    });
    initMiniPlayer(player, buttons, () => activeIndex);
    player.addEventListener('ended', () => {
        if (isAcgMode()) playTrackAt(activeIndex + 1);
    });
    player.addEventListener('error', () => {
        syncDeckState(false);
        if (status) status.textContent = '这首歌曲暂时无法播放。';
    });

    buttons.forEach((button, idx) => {
        button.addEventListener('click', () => {
            if (activeIndex === idx && !player.paused) {
                player.pause();
                return;
            }
            playTrackAt(idx);
        });
    });

    if (playBtn) {
        playBtn.addEventListener('click', () => {
            if (activeIndex < 0) {
                playTrackAt(0);
            } else if (player.paused) {
                player.play().catch(() => {});
            } else {
                player.pause();
            }
        });
    }

    if (prevBtn) prevBtn.addEventListener('click', () => playTrackAt(activeIndex <= 0 ? buttons.length - 1 : activeIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => playTrackAt(activeIndex < 0 ? 0 : activeIndex + 1));

    if (seekBar) {
        seekBar.addEventListener('input', () => {
            isSeeking = true;
            const pct = parseFloat(seekBar.value) || 0;
            seekBar.style.setProperty('--progress', `${pct}%`);
            if (Number.isFinite(player.duration) && curTimeEl) {
                curTimeEl.textContent = formatClock((pct / 100) * player.duration);
            }
        });
        seekBar.addEventListener('change', () => {
            const pct = parseFloat(seekBar.value) || 0;
            if (Number.isFinite(player.duration)) {
                player.currentTime = (pct / 100) * player.duration;
            }
            isSeeking = false;
        });
    }

    if (muteBtn) {
        muteBtn.addEventListener('click', () => {
            player.muted = !player.muted;
            muteBtn.textContent = player.muted ? '静' : '音';
            muteBtn.setAttribute('aria-pressed', String(player.muted));
        });
    }

    // 黑胶唱片点击小彩蛋
    const vinyl = document.getElementById('vinyl-disc');
    if (vinyl) {
        const trackNotes = [
            '♪ 《神のまにまに》：写代码卡壳时循环，心情立刻变轻快。',
            '♪ 《老人と海》：适合吹着夏夜晚风散步，或看着窗外积云单曲循环的一首。',
            '♪ 《強風オールバック》：出门遇大风脑内自动播放的洗脑神曲！',
        ];
        const triggerVinylEgg = () => {
            vinyl.classList.remove('is-boost');
            void vinyl.offsetWidth;
            vinyl.classList.add('is-boost');
            setTimeout(() => vinyl.classList.remove('is-boost'), 950);
            const msg = activeIndex >= 0 && trackNotes[activeIndex]
                ? trackNotes[activeIndex]
                : '♪ 轻轻拨动了黑胶：先从歌单里挑一首放吧 ✦';
            showBookmarkToast(msg);
        };
        vinyl.addEventListener('click', triggerVinylEgg);
        vinyl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerVinylEgg();
            }
        });
    }
}
