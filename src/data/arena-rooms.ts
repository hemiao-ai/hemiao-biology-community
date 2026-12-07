/** 社区版竞技场房间。 */
export interface ArenaRoomDef { id: string; title: string; subtitle: string; book: string; open: boolean; tips?: string; stages?: [string, string, string] }
export const ARENA_ROOMS: ArenaRoomDef[] = [
  { id: "structures", title: "结构速认", subtitle: "在细胞图和显微视野里点出指定结构", book: "七上 · 细胞 · 七下 · 血液 · 八下 · 原生生物", open: true,
    tips: "先认“框架”再认“零件”：植物细胞外有细胞壁、中间是大液泡；颜色最深的圆点通常是细胞核；圆而亮、边缘又黑又粗的是气泡。",
    stages: ["洋葱表皮、口腔上皮：细胞壁、细胞膜、细胞核、气泡", "黑藻叶绿体、叶表皮气孔、血细胞", "草履虫的各个结构、血小板与白细胞"] },
  { id: "groups", title: "类群速分", subtitle: "把生物归入对应类群，再凭特征判断类群", book: "八下 · 生物的多样性", open: true,
    tips: "植物看“根、茎、叶、输导组织、种子、果皮”；动物先分有无脊柱，再看呼吸、体表、生殖和体温。名字里有“鱼”的不一定是鱼。",
    stages: ["植物五大类群：藻类、苔藓、蕨类、裸子、被子", "脊椎动物五大类：鱼、两栖、爬行、鸟、哺乳", "只给特征，判断属于哪个类群"] },
  { id: "foodweb", title: "食物网推演", subtitle: "数食物链、找顶端生物、推断数量变化", book: "八下 · 生态系统", open: true,
    tips: "食物链从生产者开始，箭头指向吃它的生物，不写分解者和非生物部分；数食物链时从每个生产者出发，一直走到没有箭头指出的生物。",
    stages: ["数食物链、找处在顶端的生物", "辨认正确的食物链写法", "捕杀或减少一种生物后，另一种怎样变化"] },
  { id: "genetics", title: "遗传速算", subtitle: "基因组成、性状比例与生男生女", book: "八上 · 遗传和变异", open: true,
    tips: "先写出亲代产生的生殖细胞，再组合出后代：Aa × Aa → AA : Aa : aa = 1 : 2 : 1，显性性状占 3/4；生男生女取决于精子带 X 还是 Y，概率各 1/2。",
    stages: ["后代比例与生男生女", "由后代推亲代的基因组成", "再生一个孩子、再生一个男孩的概率"] },
];
export const arenaRoom = (id: string) => ARENA_ROOMS.find(r => r.id === id && r.open);
export const ROOM_LESSONS: Record<string, string> = { structures: "bsd-g7a/c2s1k2", groups: "bsd-g8b/c18s3", foodweb: "bsd-g8b/c20s3", genetics: "bsd-g8a/c16s3" };
