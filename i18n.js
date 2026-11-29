(() => {
  'use strict';

  const LANGUAGES = [
    ['en', 'English'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'],
    ['it', 'Italiano'], ['pt', 'Português'], ['nl', 'Nederlands'], ['pl', 'Polski'],
    ['cs', 'Čeština'], ['sk', 'Slovenčina'], ['sv', 'Svenska'], ['da', 'Dansk'],
    ['no', 'Norsk'], ['fi', 'Suomi'], ['et', 'Eesti'], ['lv', 'Latviešu'],
    ['lt', 'Lietuvių'], ['el', 'Ελληνικά'], ['ro', 'Română'], ['hu', 'Magyar'],
    ['bg', 'Български'], ['hr', 'Hrvatski'], ['sl', 'Slovenščina'], ['uk', 'Українська'],
    ['ru', 'Русский'], ['tr', 'Türkçe']
  ];

  const CORE_KEYS = [
    'Language', 'Plans', 'Guided tour', 'Hide garden', 'Show garden',
    'Start collaboration', 'Close collaboration', 'View / Floors', 'Goal', 'Status',
    'Details', 'Switch', 'Requirements', 'Chat', 'Costs', 'Analysis', 'Studio',
    'Previous', 'Pause', 'Continue', 'Next', 'Exit', 'Close'
  ];

  const CORE_VALUES = {
    de: ['Sprache','Tarife','Geführte Tour','Garten ausblenden','Garten anzeigen','Zusammenarbeit starten','Zusammenarbeit schließen','Ansicht / Etagen','Ziel','Status','Details','Wechseln','Anforderungen','Chat','Kosten','Analyse','Studio','Zurück','Pause','Weiter','Nächste','Beenden','Schließen'],
    fr: ['Langue','Offres','Visite guidée','Masquer le jardin','Afficher le jardin','Démarrer la collaboration','Fermer la collaboration','Vue / Étages','Objectif','État','Détails','Changer','Besoins','Discussion','Coûts','Analyse','Studio','Précédent','Pause','Continuer','Suivant','Quitter','Fermer'],
    es: ['Idioma','Planes','Visita guiada','Ocultar jardín','Mostrar jardín','Iniciar colaboración','Cerrar colaboración','Vista / Plantas','Objetivo','Estado','Detalles','Cambiar','Requisitos','Chat','Costes','Análisis','Estudio','Anterior','Pausa','Continuar','Siguiente','Salir','Cerrar'],
    it: ['Lingua','Piani','Visita guidata','Nascondi giardino','Mostra giardino','Avvia collaborazione','Chiudi collaborazione','Vista / Piani','Obiettivo','Stato','Dettagli','Cambia','Requisiti','Chat','Costi','Analisi','Studio','Precedente','Pausa','Continua','Successivo','Esci','Chiudi'],
    pt: ['Idioma','Planos','Visita guiada','Ocultar jardim','Mostrar jardim','Iniciar colaboração','Fechar colaboração','Vista / Pisos','Objetivo','Estado','Detalhes','Mudar','Requisitos','Chat','Custos','Análise','Estúdio','Anterior','Pausa','Continuar','Seguinte','Sair','Fechar'],
    nl: ['Taal','Abonnementen','Rondleiding','Tuin verbergen','Tuin tonen','Samenwerking starten','Samenwerking sluiten','Weergave / Verdiepingen','Doel','Status','Details','Wisselen','Vereisten','Chat','Kosten','Analyse','Studio','Vorige','Pauze','Doorgaan','Volgende','Afsluiten','Sluiten'],
    pl: ['Język','Plany','Zwiedzanie','Ukryj ogród','Pokaż ogród','Rozpocznij współpracę','Zamknij współpracę','Widok / Piętra','Cel','Status','Szczegóły','Zmień','Wymagania','Czat','Koszty','Analiza','Studio','Poprzedni','Pauza','Kontynuuj','Następny','Wyjdź','Zamknij'],
    cs: ['Jazyk','Tarify','Prohlídka','Skrýt zahradu','Zobrazit zahradu','Zahájit spolupráci','Ukončit spolupráci','Pohled / Podlaží','Cíl','Stav','Podrobnosti','Přepnout','Požadavky','Chat','Náklady','Analýza','Studio','Předchozí','Pozastavit','Pokračovat','Další','Ukončit','Zavřít'],
    sk: ['Jazyk','Plány','Prehliadka','Skryť záhradu','Zobraziť záhradu','Začať spoluprácu','Ukončiť spoluprácu','Pohľad / Podlažia','Cieľ','Stav','Podrobnosti','Prepnúť','Požiadavky','Chat','Náklady','Analýza','Štúdio','Predchádzajúci','Pauza','Pokračovať','Ďalší','Ukončiť','Zavrieť'],
    sv: ['Språk','Planer','Guidad tur','Dölj trädgård','Visa trädgård','Starta samarbete','Stäng samarbete','Vy / Våningar','Mål','Status','Detaljer','Byt','Krav','Chatt','Kostnader','Analys','Studio','Föregående','Paus','Fortsätt','Nästa','Avsluta','Stäng'],
    da: ['Sprog','Planer','Guidet tur','Skjul have','Vis have','Start samarbejde','Luk samarbejde','Visning / Etager','Mål','Status','Detaljer','Skift','Krav','Chat','Omkostninger','Analyse','Studio','Forrige','Pause','Fortsæt','Næste','Afslut','Luk'],
    no: ['Språk','Planer','Omvisning','Skjul hage','Vis hage','Start samarbeid','Lukk samarbeid','Visning / Etasjer','Mål','Status','Detaljer','Bytt','Krav','Chat','Kostnader','Analyse','Studio','Forrige','Pause','Fortsett','Neste','Avslutt','Lukk'],
    fi: ['Kieli','Paketit','Opastettu kierros','Piilota puutarha','Näytä puutarha','Aloita yhteistyö','Sulje yhteistyö','Näkymä / Kerrokset','Tavoite','Tila','Tiedot','Vaihda','Vaatimukset','Keskustelu','Kustannukset','Analyysi','Studio','Edellinen','Tauko','Jatka','Seuraava','Poistu','Sulje'],
    et: ['Keel','Paketid','Giidiga tuur','Peida aed','Näita aeda','Alusta koostööd','Sulge koostöö','Vaade / Korrused','Eesmärk','Olek','Üksikasjad','Vaheta','Nõuded','Vestlus','Kulud','Analüüs','Stuudio','Eelmine','Paus','Jätka','Järgmine','Välju','Sulge'],
    lv: ['Valoda','Plāni','Ekskursija','Paslēpt dārzu','Rādīt dārzu','Sākt sadarbību','Aizvērt sadarbību','Skats / Stāvi','Mērķis','Statuss','Detaļas','Mainīt','Prasības','Tērzēšana','Izmaksas','Analīze','Studija','Iepriekšējais','Pauze','Turpināt','Nākamais','Iziet','Aizvērt'],
    lt: ['Kalba','Planai','Ekskursija','Slėpti sodą','Rodyti sodą','Pradėti bendradarbiauti','Uždaryti bendradarbiavimą','Vaizdas / Aukštai','Tikslas','Būsena','Išsamiau','Keisti','Reikalavimai','Pokalbis','Išlaidos','Analizė','Studija','Ankstesnis','Pauzė','Tęsti','Kitas','Išeiti','Uždaryti'],
    el: ['Γλώσσα','Προγράμματα','Ξενάγηση','Απόκρυψη κήπου','Εμφάνιση κήπου','Έναρξη συνεργασίας','Κλείσιμο συνεργασίας','Προβολή / Όροφοι','Στόχος','Κατάσταση','Λεπτομέρειες','Αλλαγή','Απαιτήσεις','Συνομιλία','Κόστη','Ανάλυση','Στούντιο','Προηγούμενο','Παύση','Συνέχεια','Επόμενο','Έξοδος','Κλείσιμο'],
    ro: ['Limbă','Planuri','Tur ghidat','Ascunde grădina','Arată grădina','Începe colaborarea','Închide colaborarea','Vedere / Etaje','Obiectiv','Stare','Detalii','Schimbă','Cerințe','Chat','Costuri','Analiză','Studio','Anterior','Pauză','Continuă','Următor','Ieșire','Închide'],
    hu: ['Nyelv','Csomagok','Vezetett túra','Kert elrejtése','Kert megjelenítése','Együttműködés indítása','Együttműködés bezárása','Nézet / Szintek','Cél','Állapot','Részletek','Váltás','Követelmények','Csevegés','Költségek','Elemzés','Stúdió','Előző','Szünet','Folytatás','Következő','Kilépés','Bezárás'],
    bg: ['Език','Планове','Обиколка','Скрий градината','Покажи градината','Започни сътрудничество','Затвори сътрудничеството','Изглед / Етажи','Цел','Състояние','Подробности','Смени','Изисквания','Чат','Разходи','Анализ','Студио','Предишен','Пауза','Продължи','Следващ','Изход','Затвори'],
    hr: ['Jezik','Planovi','Vođeni obilazak','Sakrij vrt','Prikaži vrt','Pokreni suradnju','Zatvori suradnju','Prikaz / Katovi','Cilj','Status','Detalji','Promijeni','Zahtjevi','Razgovor','Troškovi','Analiza','Studio','Prethodno','Pauza','Nastavi','Sljedeće','Izlaz','Zatvori'],
    sl: ['Jezik','Paketi','Voden ogled','Skrij vrt','Prikaži vrt','Začni sodelovanje','Zapri sodelovanje','Pogled / Nadstropja','Cilj','Stanje','Podrobnosti','Zamenjaj','Zahteve','Klepet','Stroški','Analiza','Studio','Prejšnje','Premor','Nadaljuj','Naslednje','Izhod','Zapri'],
    uk: ['Мова','Плани','Екскурсія','Сховати сад','Показати сад','Почати співпрацю','Закрити співпрацю','Вигляд / Поверхи','Мета','Стан','Деталі','Змінити','Вимоги','Чат','Витрати','Аналіз','Студія','Попередній','Пауза','Продовжити','Наступний','Вийти','Закрити'],
    ru: ['Язык','Тарифы','Экскурсия','Скрыть сад','Показать сад','Начать совместную работу','Закрыть совместную работу','Вид / Этажи','Цель','Статус','Подробнее','Сменить','Требования','Чат','Стоимость','Анализ','Студия','Назад','Пауза','Продолжить','Далее','Выйти','Закрыть'],
    tr: ['Dil','Planlar','Rehberli tur','Bahçeyi gizle','Bahçeyi göster','İş birliğini başlat','İş birliğini kapat','Görünüm / Katlar','Hedef','Durum','Ayrıntılar','Değiştir','Gereksinimler','Sohbet','Maliyetler','Analiz','Stüdyo','Önceki','Duraklat','Devam et','Sonraki','Çıkış','Kapat']
  };

  const AUX_VALUES = {
    de:['Identität','Online','Gast','Freier Zugang'], fr:['Identité','En ligne','Visiteur','Accès gratuit'],
    es:['Identidad','En línea','Visitante','Acceso gratuito'], it:['Identità','Online','Visitatore','Accesso gratuito'],
    pt:['Identidade','Online','Visitante','Acesso gratuito'], nl:['Identiteit','Online','Gast','Gratis toegang'],
    pl:['Tożsamość','Online','Gość','Bezpłatny dostęp'], cs:['Identita','Online','Host','Volný přístup'],
    sk:['Identita','Online','Hosť','Voľný prístup'], sv:['Identitet','Online','Gäst','Fri åtkomst'],
    da:['Identitet','Online','Gæst','Gratis adgang'], no:['Identitet','På nett','Gjest','Gratis tilgang'],
    fi:['Tunnus','Paikalla','Vieras','Vapaa pääsy'], et:['Identiteet','Võrgus','Külaline','Tasuta juurdepääs'],
    lv:['Identitāte','Tiešsaistē','Viesis','Bezmaksas piekļuve'], lt:['Tapatybė','Prisijungę','Svečias','Nemokama prieiga'],
    el:['Ταυτότητα','Σε σύνδεση','Επισκέπτης','Δωρεάν πρόσβαση'], ro:['Identitate','Online','Vizitator','Acces gratuit'],
    hu:['Azonosító','Online','Vendég','Ingyenes hozzáférés'], bg:['Самоличност','Онлайн','Гост','Безплатен достъп'],
    hr:['Identitet','Na mreži','Gost','Besplatan pristup'], sl:['Identiteta','Na spletu','Gost','Brezplačen dostop'],
    uk:['Профіль','Онлайн','Гість','Безкоштовний доступ'], ru:['Профиль','Онлайн','Гость','Бесплатный доступ'],
    tr:['Kimlik','Çevrimiçi','Ziyaretçi','Ücretsiz erişim']
  };

  const EN_EXACT = {
    '空间概览':'Space overview','筑境 4D · ArchiSpace':'ArchiSpace 4D','免费初级版 · 免注册':'Free Starter · No sign-up',
    '身份':'Identity','免费体验访客':'Guest visitor','免注册畅用':'Free access','在线':'Online','切换':'Switch',
    '目标':'Goal','详情':'Details','状态':'Status','正在加载 4 层 3D 模型...':'Loading the four-storey 3D model…',
    '顾客目标明细':'Client goals','顾客目标与对齐状态':'Client goals and alignment','关闭':'Close',
    '视角 / 楼层':'View / Floors','全屋去墙透视':'Whole-home cutaway','楼层与房间视角':'Floors and room views',
    '楼层与结构显示':'Floors and structure','2F 二层':'2F Upper floor','1F 一层':'1F Ground floor','B1 夹层':'B1 Mezzanine','B2 地下室':'B2 Basement',
    '隐藏吊顶':'Hide ceilings','隐藏四周墙壁':'Hide perimeter walls','显示花园':'Show garden','隐藏花园':'Hide garden',
    '自动慢速旋转':'Slow auto-rotate','桌面静态阴影':'Desktop shadows','房间视角预设':'Room viewpoints',
    '版本权益':'Plans','实景导览':'Guided tour','开始协作':'Start collaboration','收起协作':'Close collaboration',
    '实景导览控制':'Guided tour controls','全屋鸟瞰':'Whole-home overview','上一段':'Previous','暂停':'Pause','继续':'Continue','下一段':'Next','退出':'Exit',
    '协作工具栏':'Collaboration toolbar','未连接':'Offline','漫游':'Orbit','拖动透视':'Peek inside','开关柜门':'Open cabinets','标注':'Pins','量尺':'Measure','切换身份':'Switch role',
    '团队协作面板':'Team workspace','需求':'Requirements','群聊':'Chat','造物':'Create','版本':'Versions','造价':'Costs','体检':'Analysis','全链路':'Lifecycle','工作室':'Studio',
    '客户最新需求清单':'Latest client requirements','新增客户需求...':'Add a client requirement…','添加':'Add',
    '供应商细节待办与确认事项':'Supplier details to confirm','供应商提交待确认细节...':'Add a supplier item for confirmation…','提交':'Submit',
    '登录后可群聊（输入 @ 可提醒群里成员），或点选任意构件添加修改标注。':'Sign in to chat with the team, mention members with @, or select any element to add a revision pin.',
    '图生 3D 物件 / 纹理原样平铺':'Image-to-3D object / original texture tiling','未选中构件（点击模型任意处即可选定贴图表面）':'No element selected — click a surface in the model.',
    '上传参考图片或材质纹理：':'Upload a reference image or material texture:','宽 W (mm)':'Width W (mm)','深 D (mm)':'Depth D (mm)','高 H (mm)':'Height H (mm)',
    '生成 3D 放入空间':'Generate 3D object','原样平铺到选中面':'Tile on selected surface','当前预览草稿（未同步基础版）':'Current preview draft (not synced to Base)',
    '更新尺寸':'Update size','旋转45°':'Rotate 45°','一键取消':'Cancel','保存个人版本并提交总监审批':'Save personal version and submit for approval',
    '免费体验专业版':'Try Pro free','历史版本永久保留':'Version history retained','暂无修改标注。点击模型任意位置选择「标注修改」或切换顶部「标注」即可记录。':'No revision pins yet. Select a model element or switch to Pin mode to add one.',
    '按住 Shift 可锁定水平/垂直轴':'Hold Shift to lock the horizontal or vertical axis','清空全部':'Clear all','暂无量尺记录。切换到「量尺」依次点击两点即可精确测量（mm）。':'No measurements yet. Switch to Measure and select two points.',
    '实时重算':'Recalculate','实时 3D 模拟':'Live 3D simulation','渲染 3D 门扇扫掠':'Render 3D door swing','按建议横移避让':'Apply suggested offset','清除':'Clear',
    '导出 CSV':'Export CSV','+ 建档':'+ Add item','上传木作体块':'Upload millwork model','上传 CAD 图纸':'Upload CAD drawing','抽帧并置入 3D 锚点':'Extract frames and add 3D anchor',
    '输入群聊消息，@ 可提醒小伙伴...':'Write a team message; use @ to mention someone…','发送':'Send','构件操作栏':'Element actions','构件':'Element','取消选中构件':'Deselect element',
    '标注修改':'Add revision pin','换平铺贴图':'Change tiled texture','问AI此构件':'Ask AI about this element','房屋智能解答':'Smart home answer','关闭解答':'Close answer','定位到该空间':'Go to this space',
    '快捷提问':'Quick questions','房屋智能问答':'Smart home Q&A','询问':'Ask','添加三维修改标注':'Add 3D revision pin','构件信息':'Element information','取消':'Cancel','发布标注':'Publish pin',
    '切换协作身份 · 筑境 4D':'Switch collaboration role · ArchiSpace 4D','你的称呼（选填）':'Your name (optional)','选择身份（造价权限按身份自动隔离）':'Choose a role (cost access is separated automatically)',
    '客户/业主':'Client / Owner','项目总监':'Project lead','设计师':'Designer','施工方':'Contractor','全屋定制供应商':'Millwork supplier','灯光/软装供应商':'Lighting / furnishing supplier',
    '你的 3D 指针颜色':'Your 3D pointer colour','确认身份并同步空间':'Confirm role and sync space','继续免注册免费体验':'Continue free without signing up',
    '开箱即用 · 无需注册 · 零门槛':'Ready to use · No sign-up','筑境 4D · ArchiSpace 商业版本权益':'ArchiSpace 4D plans','初级体验版 Free':'Starter Free','当前使用中':'Current plan','专业协作版 Pro':'Pro Collaboration','团队 & 商业设计':'Teams & commercial design',
    '继续免费使用初级版':'Continue with Starter Free','免费体验专业版全部功能（演示解锁）':'Try all Pro features free (demo)','关闭版本对比窗口':'Close plan comparison',
    '删除量尺':'Delete measurement','选择指针颜色':'Choose pointer colour','加载失败':'Loading failed','已完成':'Complete','已对齐':'Aligned','待确认':'Pending confirmation','待总监审批':'Awaiting approval',
    'B1↔1F & B1↔B2 双楼梯衔接':'B1↔1F & B1↔B2 twin-stair connection','B2+B1 挑空地下室':'B2+B1 double-height basement','B1 负一楼实景书柜(图3)':'B1 mezzanine bookcase (photo 3)','B1 夹层下B2旋转楼梯':'B1–B2 spiral stair',
    'B2 酒柜/铝管酒架/镜柜/高柜':'B2 wine cabinet / aluminium rack / mirrored and tall cabinets','2F 俯瞰':'2F overview','2F 次卧床头 (圆弧格栅)':'2F guest bedroom headboard (curved slats)','2F 主卧梳妆台 (光学木影)':'2F main bedroom vanity',
    '2F 主卧床尾柜 (白影木)':'2F main bedroom footboard cabinet','2F 主卧衣帽间 (三门镜面南柜)':'2F dressing room (three-door mirrored south cabinet)','2F 主卧衣帽间 (四门光学木影北柜)':'2F dressing room (four-door north cabinet)','2F 衣帽间通往主卫 (对开移门)':'2F dressing room to en suite (double sliding door)',
    '2F 次卫磨砂玻璃门':'2F guest bathroom frosted door','2F 次卧床对面柜':'2F guest bedroom opposite cabinet','2F 次卧撞色镜脚衣柜(图2)':'2F guest bedroom contrast wardrobe (photo 2)','1F 客卫隐形门':'1F guest bathroom concealed door',
    '1F 客厅雕塑壁炉背景墙':'1F living room sculptural fireplace wall','1F 客厅波浪天花':'1F living room wave ceiling','1F 餐厅餐边柜 & 夹丝玻璃':'1F dining sideboard & wired glass','1F 餐厅宋氏木桌椅 & 45cm卡座':'1F dining table, chairs & 45 cm banquette',
    '1F 客厅放射状黑白地毯':'1F living room radial rug','1F 餐厅过道 (立体盘凤藻井)':'1F dining corridor coffered ceiling','1. 全屋鸟瞰':'1. Whole-home overview','2. 1F 入户门进门':'2. Enter through the 1F front door',
    '3. 1F 客厅壁炉与波浪天花':'3. 1F fireplace and wave ceiling','4. 经玄关过道入餐厅':'4. Hallway from foyer to dining room','5. 1F 餐厅餐边柜 & 宋氏餐桌':'5. 1F dining sideboard and table','6. 顺旋转楼梯下 B1 夹层书房':'6. Spiral stair down to the B1 study',
    '7. 沿弧梯进入 B2 挑空客厅与酒架':'7. Curved stair to the B2 lounge and wine rack','8. 2F 主卧与白影木床尾柜':'8. 2F main bedroom and footboard cabinet','9. 过门洞进 2F 衣帽间 & 次卧 40cm 柜':'9. Doorway to the 2F dressing room and guest bedroom',
    'B1夹层净高与板厚':'B1 mezzanine height and slab','双楼梯衔接与扶手':'Twin-stair connection and handrails','全屋造价与材料五金':'Whole-home costs, materials and hardware','需求与当前进度':'Requirements and current progress'
  };

  const EN_PARTS = [
    ['B1夹层1.9m · 双楼梯稳固衔接 · 定制柜与原样平铺','B1 mezzanine 1.9 m · stable twin-stair connection · custom millwork and faithful texture tiling'],
    ['描述要生成的 3D 物品或纹理用途','Describe the 3D object or texture you want to generate'],
    ['必填：请填写修改/放置原因...','Required: explain the reason for this change or placement…'],
    ['询问这栋房子的尺寸、层高、楼梯、材质、进度或造价…','Ask about dimensions, ceiling heights, stairs, materials, progress or costs…'],
    ['描述你想修改的内容','Describe the change you want'],
    ['例如：业主 / 设计师小李 / 施工张工','For example: Owner / Alex, designer / Sam, contractor'],
    ['无需注册与会员费即可直接漫游、量尺与空间体检；如需多人同屏标注或按角色隔离造价，可填写昵称随时加入协作。','Explore, measure and analyse the space without registration or membership fees. Add a nickname whenever you want to collaborate, annotate together or control cost visibility by role.'],
    ['业主与个人用户无需注册、无需缴纳任何会员费即可畅用全套初级 3D 漫游与体检功能。','Owners and individual users can use the complete Starter 3D tour and analysis tools without registration or membership fees.'],
    ['永久免费','free forever'],['免注册','no sign-up'],['专业版模块','Pro module'],['当前基础版本','Current Base version'],
    ['群聊(','Chat('],['版本(','Versions('],['标注(','Pins('],['量尺(','Measure('],['全链路(','Lifecycle('],
    ['人在线',' online'],['加载中','Loading'],['层已就绪',' floors ready'],['待审','reviews'],['标注','pins'],
    ['顾客','Client'],['项核心目标',' core goals'],['已对齐','aligned'],['正在检测','Checking'],['暂无','No '],
    ['上传','Upload'],['复制','Copy'],['打开','Open'],['导出','Export'],['刷新','Refresh'],['保存','Save'],['价格','Price'],['材料','Materials'],['工艺','Craft'],['负责人','Owner']
  ];

  const AUX_KEYS = ['Identity', 'Online', 'Guest visitor', 'Free access'];
  const CORE_PACKS = Object.fromEntries(Object.entries(CORE_VALUES).map(([code, values]) => [code, {
    ...Object.fromEntries(CORE_KEYS.map((key, i) => [key, values[i]])),
    ...Object.fromEntries(AUX_KEYS.map((key, i) => [key, AUX_VALUES[code][i]]))
  }]));
  const textSource = new WeakMap();
  const textRendered = new WeakMap();
  const attrSource = new WeakMap();
  const attrRendered = new WeakMap();
  let currentLanguage = 'en';

  function englishFrom(source) {
    if (!source) return source;
    const direct = EN_EXACT[source];
    if (direct) return direct;
    let result = source;
    for (const [from, to] of EN_PARTS) result = result.split(from).join(to);
    return result;
  }

  function localize(source) {
    const english = englishFrom(source);
    if (currentLanguage === 'en') return english;
    return (CORE_PACKS[currentLanguage] && CORE_PACKS[currentLanguage][english]) || english;
  }

  function translateTextNode(node) {
    if (!node || !node.parentElement || node.parentElement.closest('script, style, code, pre')) return;
    const current = node.nodeValue;
    if (!current || !current.trim()) return;
    if (textRendered.get(node) !== current) textSource.set(node, current);
    const source = textSource.get(node) || current;
    const leading = source.match(/^\s*/)[0];
    const trailing = source.match(/\s*$/)[0];
    const translated = leading + localize(source.trim()) + trailing;
    textRendered.set(node, translated);
    if (current !== translated) node.nodeValue = translated;
  }

  function translateAttributes(el) {
    if (!(el instanceof Element)) return;
    let sources = attrSource.get(el);
    let rendered = attrRendered.get(el);
    if (!sources) { sources = {}; attrSource.set(el, sources); }
    if (!rendered) { rendered = {}; attrRendered.set(el, rendered); }
    for (const name of ['aria-label', 'title', 'placeholder']) {
      if (!el.hasAttribute(name)) continue;
      const current = el.getAttribute(name);
      if (rendered[name] !== current) sources[name] = current;
      const translated = localize(sources[name] || current);
      rendered[name] = translated;
      if (current !== translated) el.setAttribute(name, translated);
    }
  }

  function translateTree(root = document.body) {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) translateTextNode(root);
    if (root.nodeType === Node.ELEMENT_NODE) translateAttributes(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === Node.TEXT_NODE) translateTextNode(node);
      else translateAttributes(node);
    }
  }

  function setLanguage(code, persist = true) {
    currentLanguage = LANGUAGES.some(([value]) => value === code) ? code : 'en';
    document.documentElement.lang = currentLanguage;
    document.title = currentLanguage === 'en'
      ? 'ArchiSpace 4D | Online 3D Home Tour and Spatial Analysis'
      : `ArchiSpace 4D · ${LANGUAGES.find(([value]) => value === currentLanguage)[1]}`;
    const select = document.getElementById('language-select');
    if (select) {
      select.value = currentLanguage;
      select.setAttribute('aria-label', localize('Language'));
      select.title = localize('Language');
    }
    translateTree(document.body);
    if (persist) localStorage.setItem('archispace-language', currentLanguage);
    window.dispatchEvent(new CustomEvent('archispace:languagechange', { detail: { language: currentLanguage } }));
  }

  function init() {
    const select = document.getElementById('language-select');
    if (!select) return;
    document.querySelectorAll('svg.svg-icon').forEach((icon) => {
      icon.setAttribute('aria-hidden', 'true');
      icon.setAttribute('focusable', 'false');
    });
    select.replaceChildren(...LANGUAGES.map(([value, label]) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      return option;
    }));
    select.addEventListener('change', () => setLanguage(select.value));
    const requested = new URLSearchParams(location.search).get('lang');
    const saved = localStorage.getItem('archispace-language');
    setLanguage(requested || saved || 'en', false);

    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === 'characterData') translateTextNode(record.target);
        if (record.type === 'attributes') translateAttributes(record.target);
        for (const node of record.addedNodes) translateTree(node);
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'title', 'placeholder'] });
  }

  window.ArchiSpaceI18n = { setLanguage, languages: LANGUAGES, translate: localize };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
