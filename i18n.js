(() => {
  'use strict';

  const LANGUAGES = [
    ['zh', '中文'],
    ['en', 'English'],
    ['de', 'Deutsch'],
    ['fr', 'Français'],
    ['it', 'Italiano'],
    ['es', 'Español'],
    ['nl', 'Nederlands']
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
    '4D 设计协同':'4D design coordination','项目工作台':'Project workspace','需求 → 设计 → 造价 → 交付':'Brief → Design → Cost → Delivery','实时':'Live','语言':'Language','使用指南':'Guide','材料温度板':'Material mood board',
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
    '团队协作面板':'Team workspace','需求':'Requirements','群聊':'Chat','造物':'Create','版本':'Versions','造价':'Costs','体检':'Analysis','全链路':'Lifecycle','工作室':'Studio','智控':'Smart Twin','日景':'Daylight','傍晚':'Evening','改尺寸(mm)':'Resize (mm)','实景':'PBR View','白陶':'White Clay','消偏 745:670':'Deskew 745:670','▶ 拼装':'▶ Assemble','轻量植物/雕花 LOD':'Lightweight Foliage/Relief LOD','白陶净形模式 (Clay Study)':'White Clay Study Mode','全层门扇扫掠扫描':'Scan All Door Swings','5cm 网格可达性检测':'5cm BFS Reachability','导出 AIA 图层 DXF':'Export AIA DXF','导出 A3 成套图纸':'Export A3 Sheet Set','精确面积表 CSV':'Area Schedule CSV','5cm 网格连通性自检':'5cm BFS Connectivity',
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
  let currentLanguage = 'zh';

  const PHRASES = {
    de: {
      '语言':'Sprache','版本权益':'Tarife','实景导览':'Geführte Tour','隐藏花园':'Garten ausblenden','显示花园':'Garten anzeigen','开始协作':'Zusammenarbeit starten','收起协作':'Zusammenarbeit schließen','视角 / 楼层':'Ansicht / Etagen','目标':'Ziel','状态':'Status','详情':'Details','切换':'Wechseln','需求':'Anforderungen','群聊':'Chat','造价':'Kosten','体检':'Analyse','工作室':'Studio','造物':'Erzeugen','版本':'Versionen','标注':'Markierungen','量尺':'Messen','全链路':'Ablauf','上一段':'Zurück','暂停':'Pause','继续':'Weiter','下一段':'Weiter','退出':'Beenden','关闭':'Schließen',
      '身份':'Identität','在线':'Online','免费体验访客':'Gast','免注册畅用':'Freier Zugang','切换身份':'Rolle wechseln','未连接':'Nicht verbunden','漫游':'Rundgang','拖动透视':'Hineinsehen','开关柜门':'Schrank öffnen','闭合复位':'Schließen','添加':'Hinzufügen','提交':'Senden','发送':'Senden','取消':'Abbrechen','清除':'Löschen','删除':'Löschen','确认':'Bestätigen','驳回':'Ablehnen','定位查看':'Dorthin springen','定位到该空间':'Zu diesem Raum','导出 CSV':'CSV exportieren','+ 建档':'+ Anlegen','保存':'Speichern','刷新':'Aktualisieren','打开':'Öffnen','复制':'Kopieren',
      '4D 设计协同':'4D-Planungskoordination','项目工作台':'Projektbereich','需求 → 设计 → 造价 → 交付':'Bedarf → Entwurf → Kosten → Übergabe','实时':'Live',' · 标注 ':' · Markierungen ','询问这栋房子的尺寸、层高、楼梯、材质、进度或造价…':'Fragen Sie nach Maßen, Raumhöhen, Treppen, Materialien, Fortschritt oder Kosten…',
      '客户最新需求清单':'Aktuelle Kundenanforderungen','新增客户需求...':'Neue Anforderung…','供应商细节待办与确认事项':'Lieferantendetails zur Bestätigung','供应商提交待确认细节...':'Detail zur Bestätigung…','标为待确认':'Als offen markieren','标为已完成':'Als erledigt markieren','确认细节':'Detail bestätigen','重开确认':'Erneut prüfen',
      '登录后可群聊（输入 @ 可提醒群里成员），或点选任意构件添加修改标注。':'Nach der Anmeldung chatten (mit @ erwähnen) oder ein Bauteil antippen, um eine Änderung zu markieren.','输入群聊消息，@ 可提醒小伙伴...':'Nachricht schreiben, mit @ erwähnen…',
      '图生 3D 物件 / 纹理原样平铺':'Bild zu 3D / Textur original kacheln','未选中构件（点击模型任意处即可选定贴图表面）':'Kein Bauteil gewählt — eine Fläche im Modell anklicken.','上传参考图片或材质纹理：':'Referenzbild oder Textur hochladen:','宽 W (mm)':'Breite B (mm)','深 D (mm)':'Tiefe T (mm)','高 H (mm)':'Höhe H (mm)','生成 3D 放入空间':'3D erzeugen und platzieren','原样平铺到选中面':'Auf die Fläche kacheln','当前预览草稿（未同步基础版）':'Aktuelle Vorschau (noch nicht in der Basis)','更新尺寸':'Maße aktualisieren','旋转45°':'45° drehen','一键取消':'Verwerfen','保存个人版本并提交总监审批':'Eigene Version speichern und zur Freigabe senden','必填：请填写修改/放置原因...':'Pflicht: Grund der Änderung oder Platzierung…','描述要生成的 3D 物品或纹理用途':'Beschreiben Sie das 3D-Objekt oder die Textur',
      '免费体验专业版':'Pro kostenlos testen','历史版本永久保留':'Versionshistorie bleibt erhalten','当前基础版本':'Aktuelle Basisversion','暂无修改标注。点击模型任意位置选择「标注修改」或切换顶部「标注」即可记录。':'Noch keine Markierungen. Ein Bauteil wählen oder den Modus „Markierungen“ einschalten.','按住 Shift 可锁定水平/垂直轴':'Umschalt halten, um die Achse zu sperren','清空全部':'Alles löschen','暂无量尺记录。切换到「量尺」依次点击两点即可精确测量（mm）。':'Noch keine Maße. Modus „Messen“ wählen und zwei Punkte anklicken.','实时重算':'Neu berechnen','实时 3D 模拟':'Live-3D-Simulation','渲染 3D 门扇扫掠':'3D-Türschwenk zeigen','按建议横移避让':'Vorgeschlagenen Abstand anwenden','长 W cm':'Länge B cm','深 D cm':'Tiefe T cm','偏移 X cm':'Versatz X cm','门宽 cm':'Türbreite cm',
      'Kept 全链路构件追踪 (设计→拆单→生产→落地)':'Kept-Ablauf (Entwurf → Fertigung → Einbau)','新增追踪构件名称...':'Name des neuen Bauteils…','上传木作体块':'Möbelmodell hochladen','上传 CAD 图纸':'CAD-Zeichnung hochladen','抽帧并置入 3D 锚点':'Bilder aus Video setzen','构件操作栏':'Bauteilaktionen','构件':'Bauteil','取消选中构件':'Auswahl aufheben','标注修改':'Änderung markieren','换平铺贴图':'Kacheltextur wechseln','问AI此构件':'KI zu diesem Bauteil fragen','房屋智能解答':'Antwort zum Haus','关闭解答':'Antwort schließen','快捷提问':'Schnellfragen','房屋智能问答':'Fragen zum Haus','询问':'Fragen','添加三维修改标注':'3D-Markierung hinzufügen','构件信息':'Bauteilinfo','发布标注':'Markierung veröffentlichen',
      '拖动透视已开启：按住任意构件拖开查看，松手自动回原位':'Hineinsehen ist an: Bauteil ziehen und loslassen, es kehrt zurück','开关柜门模式：单击柜门、抽屉或家具原地开合':'Schrankmodus: Tür, Schublade oder Möbel antippen','标注模式：单击模型任意位置添加修改点':'Markierungsmodus: eine Stelle im Modell antippen','量尺模式：单击起点与终点测距（按 Shift 锁定正交）':'Messmodus: Start und Ende antippen (Umschalt sperrt die Achse)','已发布修改标注':'Markierung veröffentlicht','已选定贴图目标：':'Texturziel gewählt:','本地规则':'Lokale Regeln','内核 ':'Kern ',
      '群聊(':'Chat (','版本(':'Versionen (','标注(':'Markierungen (','量尺(':'Messen (','全链路(':'Ablauf (','人在线':' online','加载中':'Laden','4层已就绪':'4 Etagen bereit','层已就绪':' Etagen bereit','待审':'Prüfungen','层)':' Ebenen)',
      '楼层与结构显示':'Etagen und Konstruktion','隐藏吊顶':'Decken ausblenden','隐藏四周墙壁':'Außenwände ausblenden','自动慢速旋转':'Langsame Drehung','桌面静态阴影':'Schatten auf dem Desktop','房间视角预设':'Raumansichten','全屋去墙透视':'Ganzes Haus ohne Wände','2F 二层':'2F Obergeschoss','1F 一层':'1F Erdgeschoss','B1 夹层':'B1 Zwischengeschoss','B2 地下室':'B2 Untergeschoss','顾客目标与对齐状态':'Kundenziele und Abstimmung','顾客目标明细':'Kundenziele','正在加载 4 层 3D 模型...':'Das viergeschossige 3D-Modell wird geladen…','免费初级版 · 免注册':'Kostenlos · ohne Anmeldung','筑境 4D · ArchiSpace':'ArchiSpace 4D','空间概览':'Raumüberblick','确认身份并同步空间':'Identität bestätigen und Raum synchronisieren','阻断':'Blockierend','重要':'Wichtig','建议':'Hinweis','严重度':'Schwere','依据':'Grundlage','材料温度板':'Materialstimmung','使用指南':'Anleitung','漫游/旋转视角 (1)':'Rundgang / Ansicht drehen (1)','拖动任意物件查看内部，松手自动弹回原位 (2)':'Objekt ziehen, um hineinzusehen; es kehrt zurück (2)','点击柜门/抽屉原地开合 (3)':'Schranktür oder Schublade antippen (3)','点击模型任意处添加修改标注 (4)':'Stelle im Modell antippen, um zu markieren (4)','两点精确量尺 mm (5)':'Zwei Punkte messen, in mm (5)','查看免费版与专业协作版功能对比':'Kostenlos und Pro vergleichen','沿真实门洞与楼梯自动漫游全屋':'Automatisch durch Türen und Treppen gehen','显示或隐藏前院/后院/下沉花园':'Vorgarten, Hinterhof und Senkgarten ein- oder ausblenden','楼层与房间视角':'Etagen und Raumansichten','不改就无法施工或使用':'Ohne Änderung nicht ausführbar','影响使用或观感，需要修改':'Beeinträchtigt Nutzung oder Aussehen','建议优化':'Verbesserung vorschlagen','继续免注册免费体验':'Ohne Anmeldung weiter','关闭版本对比窗口':'Vergleich schließen','删除量尺':'Maß löschen','尺寸来源':'Quelle der Maße','修改所在版本':'Version der Änderung'
    },
    fr: {
      '语言':'Langue','版本权益':'Offres','实景导览':'Visite guidée','隐藏花园':'Masquer le jardin','显示花园':'Afficher le jardin','开始协作':'Démarrer la collaboration','收起协作':'Fermer la collaboration','视角 / 楼层':'Vue / Étages','目标':'Objectif','状态':'État','详情':'Détails','切换':'Changer','需求':'Besoins','群聊':'Discussion','造价':'Coûts','体检':'Analyse','工作室':'Studio','造物':'Créer','版本':'Versions','标注':'Annotations','量尺':'Mesure','全链路':'Suivi','上一段':'Précédent','暂停':'Pause','继续':'Continuer','下一段':'Suivant','退出':'Quitter','关闭':'Fermer',
      '身份':'Identité','在线':'En ligne','免费体验访客':'Visiteur','免注册畅用':'Accès gratuit','切换身份':'Changer de rôle','未连接':'Hors ligne','漫游':'Parcours','拖动透视':'Regarder dedans','开关柜门':'Ouvrir les portes','闭合复位':'Refermer','添加':'Ajouter','提交':'Envoyer','发送':'Envoyer','取消':'Annuler','清除':'Effacer','删除':'Supprimer','确认':'Confirmer','驳回':'Refuser','定位查看':'Aller voir','定位到该空间':'Aller à cet espace','导出 CSV':'Exporter CSV','+ 建档':'+ Créer','保存':'Enregistrer','刷新':'Actualiser','打开':'Ouvrir','复制':'Copier',
      '4D 设计协同':'Coordination de conception 4D','项目工作台':'Espace projet','需求 → 设计 → 造价 → 交付':'Besoin → Conception → Coût → Livraison','实时':'Direct',' · 标注 ':' · Annotations ','询问这栋房子的尺寸、层高、楼梯、材质、进度或造价…':'Demandez les dimensions, hauteurs, escaliers, matériaux, l’avancement ou les coûts…',
      '客户最新需求清单':'Derniers besoins du client','新增客户需求...':'Ajouter un besoin…','供应商细节待办与确认事项':'Détails fournisseur à confirmer','供应商提交待确认细节...':'Ajouter un détail à confirmer…','标为待确认':'Marquer à confirmer','标为已完成':'Marquer terminé','确认细节':'Confirmer le détail','重开确认':'Rouvrir',
      '登录后可群聊（输入 @ 可提醒群里成员），或点选任意构件添加修改标注。':'Connectez-vous pour discuter (avec @) ou touchez un élément pour annoter une modification.','输入群聊消息，@ 可提醒小伙伴...':'Écrire un message, @ pour mentionner…',
      '图生 3D 物件 / 纹理原样平铺':'Image vers 3D / texture d’origine','未选中构件（点击模型任意处即可选定贴图表面）':'Aucun élément choisi — cliquez une surface du modèle.','上传参考图片或材质纹理：':'Importer une image ou une texture :','宽 W (mm)':'Larg. L (mm)','深 D (mm)':'Prof. P (mm)','高 H (mm)':'Haut. H (mm)','生成 3D 放入空间':'Créer l’objet 3D','原样平铺到选中面':'Répéter sur la surface','当前预览草稿（未同步基础版）':'Brouillon actuel (pas encore dans la base)','更新尺寸':'Mettre à jour les cotes','旋转45°':'Pivoter de 45°','一键取消':'Annuler','保存个人版本并提交总监审批':'Enregistrer et soumettre à validation','必填：请填写修改/放置原因...':'Obligatoire : motif de la modification…','描述要生成的 3D 物品或纹理用途':'Décrivez l’objet 3D ou la texture',
      '免费体验专业版':'Essayer Pro gratuitement','历史版本永久保留':'L’historique est conservé','当前基础版本':'Version de base actuelle','暂无修改标注。点击模型任意位置选择「标注修改」或切换顶部「标注」即可记录。':'Aucune annotation. Choisissez un élément ou le mode Annotation.','按住 Shift 可锁定水平/垂直轴':'Maintenez Maj pour verrouiller l’axe','清空全部':'Tout effacer','暂无量尺记录。切换到「量尺」依次点击两点即可精确测量（mm）。':'Aucune mesure. Passez en mode Mesure et cliquez deux points.','实时重算':'Recalculer','实时 3D 模拟':'Simulation 3D en direct','渲染 3D 门扇扫掠':'Afficher le débattement de porte','按建议横移避让':'Appliquer le décalage proposé','长 W cm':'Long. L cm','深 D cm':'Prof. P cm','偏移 X cm':'Décal. X cm','门宽 cm':'Larg. porte cm',
      'Kept 全链路构件追踪 (设计→拆单→生产→落地)':'Suivi Kept (conception → fabrication → pose)','新增追踪构件名称...':'Nom du nouvel élément…','上传木作体块':'Importer un modèle','上传 CAD 图纸':'Importer un plan CAD','抽帧并置入 3D 锚点':'Extraire des images et ancrer','构件操作栏':'Actions sur l’élément','构件':'Élément','取消选中构件':'Désélectionner','标注修改':'Annoter une modification','换平铺贴图':'Changer la texture','问AI此构件':'Demander à l’IA','房屋智能解答':'Réponse sur la maison','关闭解答':'Fermer la réponse','快捷提问':'Questions rapides','房屋智能问答':'Questions sur la maison','询问':'Demander','添加三维修改标注':'Ajouter une annotation 3D','构件信息':'Informations','发布标注':'Publier l’annotation',
      '拖动透视已开启：按住任意构件拖开查看，松手自动回原位':'Mode regard intérieur : tirez un élément, il revient au relâchement','开关柜门模式：单击柜门、抽屉或家具原地开合':'Mode portes : touchez une porte, un tiroir ou un meuble','标注模式：单击模型任意位置添加修改点':'Mode annotation : touchez un point du modèle','量尺模式：单击起点与终点测距（按 Shift 锁定正交）':'Mode mesure : deux points (Maj verrouille l’axe)','已发布修改标注':'Annotation publiée','已选定贴图目标：':'Surface de texture :','本地规则':'Règles locales','内核 ':'Noyau ',
      '群聊(':'Discussion (','版本(':'Versions (','标注(':'Annotations (','量尺(':'Mesure (','全链路(':'Suivi (','人在线':' en ligne','加载中':'Chargement','4层已就绪':'4 niveaux prêts','层已就绪':' niveaux prêts','待审':'revues','层)':' niveaux)',
      '楼层与结构显示':'Niveaux et structure','隐藏吊顶':'Masquer les plafonds','隐藏四周墙壁':'Masquer les murs','自动慢速旋转':'Rotation lente','桌面静态阴影':'Ombres sur ordinateur','房间视角预设':'Vues des pièces','全屋去墙透视':'Maison sans murs','2F 二层':'2F Étage','1F 一层':'1F Rez-de-chaussée','B1 夹层':'B1 Mezzanine','B2 地下室':'B2 Sous-sol','顾客目标与对齐状态':'Objectifs et alignement','顾客目标明细':'Objectifs du client','正在加载 4 层 3D 模型...':'Chargement du modèle 3D sur quatre niveaux…','免费初级版 · 免注册':'Gratuit · sans inscription','筑境 4D · ArchiSpace':'ArchiSpace 4D','空间概览':'Aperçu de l’espace','确认身份并同步空间':'Confirmer l’identité et synchroniser','阻断':'Bloquant','重要':'Important','建议':'Suggestion','严重度':'Gravité','依据':'Base','材料温度板':'Ambiance des matériaux','使用指南':'Guide','漫游/旋转视角 (1)':'Parcours / faire tourner (1)','拖动任意物件查看内部，松手自动弹回原位 (2)':'Tirer un objet pour regarder dedans (2)','点击柜门/抽屉原地开合 (3)':'Toucher une porte ou un tiroir (3)','点击模型任意处添加修改标注 (4)':'Toucher le modèle pour annoter (4)','两点精确量尺 mm (5)':'Mesurer deux points, en mm (5)','查看免费版与专业协作版功能对比':'Comparer gratuit et Pro','沿真实门洞与楼梯自动漫游全屋':'Parcourir portes et escaliers','显示或隐藏前院/后院/下沉花园':'Afficher ou masquer les jardins','楼层与房间视角':'Niveaux et vues des pièces','不改就无法施工或使用':'Sans changement, ce n’est pas réalisable','影响使用或观感，需要修改':'Affecte l’usage ou l’aspect','建议优化':'Amélioration suggérée','继续免注册免费体验':'Continuer sans inscription','关闭版本对比窗口':'Fermer la comparaison','删除量尺':'Supprimer la mesure','尺寸来源':'Source des cotes','修改所在版本':'Version de la modification'
    },
    it: {
      '语言':'Lingua','版本权益':'Piani','实景导览':'Visita guidata','隐藏花园':'Nascondi giardino','显示花园':'Mostra giardino','开始协作':'Avvia collaborazione','收起协作':'Chiudi collaborazione','视角 / 楼层':'Vista / Piani','目标':'Obiettivo','状态':'Stato','详情':'Dettagli','切换':'Cambia','需求':'Requisiti','群聊':'Chat','造价':'Costi','体检':'Analisi','工作室':'Studio','造物':'Crea','版本':'Versioni','标注':'Annotazioni','量尺':'Misura','全链路':'Percorso','上一段':'Precedente','暂停':'Pausa','继续':'Continua','下一段':'Successivo','退出':'Esci','关闭':'Chiudi',
      '身份':'Identità','在线':'Online','免费体验访客':'Visitatore','免注册畅用':'Accesso gratuito','切换身份':'Cambia ruolo','未连接':'Non connesso','漫游':'Percorso','拖动透视':'Guarda dentro','开关柜门':'Apri ante','闭合复位':'Richiudi','添加':'Aggiungi','提交':'Invia','发送':'Invia','取消':'Annulla','清除':'Cancella','删除':'Elimina','确认':'Conferma','驳回':'Rifiuta','定位查看':'Vai a vedere','定位到该空间':'Vai a questo spazio','导出 CSV':'Esporta CSV','+ 建档':'+ Aggiungi','保存':'Salva','刷新':'Aggiorna','打开':'Apri','复制':'Copia',
      '4D 设计协同':'Coordinamento progettuale 4D','项目工作台':'Area di progetto','需求 → 设计 → 造价 → 交付':'Esigenza → Progetto → Costo → Consegna','实时':'Live',' · 标注 ':' · Annotazioni ','询问这栋房子的尺寸、层高、楼梯、材质、进度或造价…':'Chiedi misure, altezze, scale, materiali, avanzamento o costi…',
      '客户最新需求清单':'Ultime richieste del cliente','新增客户需求...':'Nuova richiesta…','供应商细节待办与确认事项':'Dettagli del fornitore da confermare','供应商提交待确认细节...':'Aggiungi un dettaglio da confermare…','标为待确认':'Segna da confermare','标为已完成':'Segna completato','确认细节':'Conferma dettaglio','重开确认':'Riapri',
      '登录后可群聊（输入 @ 可提醒群里成员），或点选任意构件添加修改标注。':'Accedi per chattare (con @) oppure tocca un elemento per annotare una modifica.','输入群聊消息，@ 可提醒小伙伴...':'Scrivi un messaggio, @ per menzionare…',
      '图生 3D 物件 / 纹理原样平铺':'Immagine in 3D / texture originale','未选中构件（点击模型任意处即可选定贴图表面）':'Nessun elemento selezionato — fai clic su una superficie.','上传参考图片或材质纹理：':'Carica un’immagine o una texture:','宽 W (mm)':'Larg. L (mm)','深 D (mm)':'Prof. P (mm)','高 H (mm)':'Alt. H (mm)','生成 3D 放入空间':'Crea l’oggetto 3D','原样平铺到选中面':'Ripeti sulla superficie','当前预览草稿（未同步基础版）':'Bozza attuale (non ancora in base)','更新尺寸':'Aggiorna le misure','旋转45°':'Ruota di 45°','一键取消':'Annulla','保存个人版本并提交总监审批':'Salva e invia per approvazione','必填：请填写修改/放置原因...':'Obbligatorio: motivo della modifica…','描述要生成的 3D 物品或纹理用途':'Descrivi l’oggetto 3D o la texture',
      '免费体验专业版':'Prova Pro gratis','历史版本永久保留':'La cronologia resta salvata','当前基础版本':'Versione base attuale','暂无修改标注。点击模型任意位置选择「标注修改」或切换顶部「标注」即可记录。':'Nessuna annotazione. Seleziona un elemento o la modalità Annotazioni.','按住 Shift 可锁定水平/垂直轴':'Tieni premuto Maiusc per bloccare l’asse','清空全部':'Cancella tutto','暂无量尺记录。切换到「量尺」依次点击两点即可精确测量（mm）。':'Nessuna misura. Passa a Misura e fai clic su due punti.','实时重算':'Ricalcola','实时 3D 模拟':'Simulazione 3D dal vivo','渲染 3D 门扇扫掠':'Mostra l’apertura della porta','按建议横移避让':'Applica lo spostamento suggerito','长 W cm':'Lung. L cm','深 D cm':'Prof. P cm','偏移 X cm':'Scost. X cm','门宽 cm':'Larg. porta cm',
      'Kept 全链路构件追踪 (设计→拆单→生产→落地)':'Percorso Kept (progetto → produzione → posa)','新增追踪构件名称...':'Nome del nuovo elemento…','上传木作体块':'Carica un modello','上传 CAD 图纸':'Carica un disegno CAD','抽帧并置入 3D 锚点':'Estrai fotogrammi e ancora','构件操作栏':'Azioni sull’elemento','构件':'Elemento','取消选中构件':'Deseleziona','标注修改':'Annota una modifica','换平铺贴图':'Cambia texture','问AI此构件':'Chiedi all’IA','房屋智能解答':'Risposta sulla casa','关闭解答':'Chiudi risposta','快捷提问':'Domande rapide','房屋智能问答':'Domande sulla casa','询问':'Chiedi','添加三维修改标注':'Aggiungi annotazione 3D','构件信息':'Informazioni','发布标注':'Pubblica annotazione',
      '拖动透视已开启：按住任意构件拖开查看，松手自动回原位':'Sguardo interno attivo: trascina un elemento, torna al rilascio','开关柜门模式：单击柜门、抽屉或家具原地开合':'Modalità ante: tocca un’anta, un cassetto o un mobile','标注模式：单击模型任意位置添加修改点':'Modalità annotazione: tocca un punto del modello','量尺模式：单击起点与终点测距（按 Shift 锁定正交）':'Modalità misura: due punti (Maiusc blocca l’asse)','已发布修改标注':'Annotazione pubblicata','已选定贴图目标：':'Superficie texture:','本地规则':'Regole locali','内核 ':'Nucleo ',
      '群聊(':'Chat (','版本(':'Versioni (','标注(':'Annotazioni (','量尺(':'Misura (','全链路(':'Percorso (','人在线':' online','加载中':'Caricamento','4层已就绪':'4 piani pronti','层已就绪':' piani pronti','待审':'revisioni','层)':' piani)',
      '楼层与结构显示':'Piani e struttura','隐藏吊顶':'Nascondi soffitti','隐藏四周墙壁':'Nascondi pareti','自动慢速旋转':'Rotazione lenta','桌面静态阴影':'Ombre su desktop','房间视角预设':'Viste delle stanze','全屋去墙透视':'Casa senza pareti','2F 二层':'2F Piano superiore','1F 一层':'1F Piano terra','B1 夹层':'B1 Soppalco','B2 地下室':'B2 Seminterrato','顾客目标与对齐状态':'Obiettivi e allineamento','顾客目标明细':'Obiettivi del cliente','正在加载 4 层 3D 模型...':'Caricamento del modello 3D su quattro piani…','免费初级版 · 免注册':'Gratis · senza registrazione','筑境 4D · ArchiSpace':'ArchiSpace 4D','空间概览':'Panoramica dello spazio','确认身份并同步空间':'Conferma identità e sincronizza','阻断':'Bloccante','重要':'Importante','建议':'Suggerimento','严重度':'Gravità','依据':'Base','材料温度板':'Atmosfera dei materiali','使用指南':'Guida','漫游/旋转视角 (1)':'Percorso / ruota la vista (1)','拖动任意物件查看内部，松手自动弹回原位 (2)':'Trascina un oggetto per guardare dentro (2)','点击柜门/抽屉原地开合 (3)':'Tocca un’anta o un cassetto (3)','点击模型任意处添加修改标注 (4)':'Tocca il modello per annotare (4)','两点精确量尺 mm (5)':'Misura due punti, in mm (5)','查看免费版与专业协作版功能对比':'Confronta gratis e Pro','沿真实门洞与楼梯自动漫游全屋':'Percorri porte e scale','显示或隐藏前院/后院/下沉花园':'Mostra o nascondi i giardini','楼层与房间视角':'Piani e viste delle stanze','不改就无法施工或使用':'Senza modifica non è realizzabile','影响使用或观感，需要修改':'Influisce sull’uso o sull’aspetto','建议优化':'Miglioramento suggerito','继续免注册免费体验':'Continua senza registrazione','关闭版本对比窗口':'Chiudi il confronto','删除量尺':'Elimina misura','尺寸来源':'Origine delle misure','修改所在版本':'Versione della modifica'
    },
    es: {
      '语言':'Idioma','版本权益':'Planes','实景导览':'Visita guiada','隐藏花园':'Ocultar jardín','显示花园':'Mostrar jardín','开始协作':'Iniciar colaboración','收起协作':'Cerrar colaboración','视角 / 楼层':'Vista / Plantas','目标':'Objetivo','状态':'Estado','详情':'Detalles','切换':'Cambiar','需求':'Requisitos','群聊':'Chat','造价':'Costes','体检':'Análisis','工作室':'Estudio','造物':'Crear','版本':'Versiones','标注':'Anotaciones','量尺':'Medir','全链路':'Seguimiento','上一段':'Anterior','暂停':'Pausa','继续':'Continuar','下一段':'Siguiente','退出':'Salir','关闭':'Cerrar',
      '身份':'Identidad','在线':'En línea','免费体验访客':'Visitante','免注册畅用':'Acceso gratuito','切换身份':'Cambiar de rol','未连接':'Sin conexión','漫游':'Recorrido','拖动透视':'Mirar dentro','开关柜门':'Abrir puertas','闭合复位':'Cerrar','添加':'Añadir','提交':'Enviar','发送':'Enviar','取消':'Cancelar','清除':'Borrar','删除':'Eliminar','确认':'Confirmar','驳回':'Rechazar','定位查看':'Ir a ver','定位到该空间':'Ir a este espacio','导出 CSV':'Exportar CSV','+ 建档':'+ Crear','保存':'Guardar','刷新':'Actualizar','打开':'Abrir','复制':'Copiar',
      '4D 设计协同':'Coordinación de diseño 4D','项目工作台':'Espacio del proyecto','需求 → 设计 → 造价 → 交付':'Necesidad → Diseño → Coste → Entrega','实时':'En vivo',' · 标注 ':' · Anotaciones ','询问这栋房子的尺寸、层高、楼梯、材质、进度或造价…':'Pregunta por medidas, alturas, escaleras, materiales, avance o costes…',
      '客户最新需求清单':'Últimas necesidades del cliente','新增客户需求...':'Añadir una necesidad…','供应商细节待办与确认事项':'Detalles del proveedor por confirmar','供应商提交待确认细节...':'Añadir un detalle por confirmar…','标为待确认':'Marcar pendiente','标为已完成':'Marcar hecho','确认细节':'Confirmar detalle','重开确认':'Reabrir',
      '登录后可群聊（输入 @ 可提醒群里成员），或点选任意构件添加修改标注。':'Entra para chatear (con @) o toca un elemento para anotar un cambio.','输入群聊消息，@ 可提醒小伙伴...':'Escribe un mensaje; @ para mencionar…',
      '图生 3D 物件 / 纹理原样平铺':'Imagen a 3D / textura original','未选中构件（点击模型任意处即可选定贴图表面）':'Ningún elemento elegido: haz clic en una superficie.','上传参考图片或材质纹理：':'Sube una imagen o una textura:','宽 W (mm)':'Ancho A (mm)','深 D (mm)':'Fondo F (mm)','高 H (mm)':'Alto H (mm)','生成 3D 放入空间':'Crear el objeto 3D','原样平铺到选中面':'Repetir en la superficie','当前预览草稿（未同步基础版）':'Borrador actual (aún no está en la base)','更新尺寸':'Actualizar medidas','旋转45°':'Girar 45°','一键取消':'Cancelar','保存个人版本并提交总监审批':'Guardar y enviar a aprobación','必填：请填写修改/放置原因...':'Obligatorio: motivo del cambio…','描述要生成的 3D 物品或纹理用途':'Describe el objeto 3D o la textura',
      '免费体验专业版':'Probar Pro gratis','历史版本永久保留':'El historial se conserva','当前基础版本':'Versión base actual','暂无修改标注。点击模型任意位置选择「标注修改」或切换顶部「标注」即可记录。':'Aún no hay anotaciones. Elige un elemento o el modo Anotaciones.','按住 Shift 可锁定水平/垂直轴':'Mantén Mayús para bloquear el eje','清空全部':'Borrar todo','暂无量尺记录。切换到「量尺」依次点击两点即可精确测量（mm）。':'Aún no hay medidas. Pasa a Medir y marca dos puntos.','实时重算':'Recalcular','实时 3D 模拟':'Simulación 3D en vivo','渲染 3D 门扇扫掠':'Mostrar el barrido de la puerta','按建议横移避让':'Aplicar el desplazamiento sugerido','长 W cm':'Largo A cm','深 D cm':'Fondo F cm','偏移 X cm':'Despl. X cm','门宽 cm':'Ancho puerta cm',
      'Kept 全链路构件追踪 (设计→拆单→生产→落地)':'Seguimiento Kept (diseño → producción → obra)','新增追踪构件名称...':'Nombre del nuevo elemento…','上传木作体块':'Subir un modelo','上传 CAD 图纸':'Subir un plano CAD','抽帧并置入 3D 锚点':'Extraer fotogramas y anclar','构件操作栏':'Acciones del elemento','构件':'Elemento','取消选中构件':'Quitar selección','标注修改':'Anotar un cambio','换平铺贴图':'Cambiar textura','问AI此构件':'Preguntar a la IA','房屋智能解答':'Respuesta sobre la casa','关闭解答':'Cerrar respuesta','快捷提问':'Preguntas rápidas','房屋智能问答':'Preguntas sobre la casa','询问':'Preguntar','添加三维修改标注':'Añadir anotación 3D','构件信息':'Información','发布标注':'Publicar anotación',
      '拖动透视已开启：按住任意构件拖开查看，松手自动回原位':'Mirar dentro está activo: arrastra un elemento y vuelve al soltar','开关柜门模式：单击柜门、抽屉或家具原地开合':'Modo puertas: toca una puerta, un cajón o un mueble','标注模式：单击模型任意位置添加修改点':'Modo anotación: toca un punto del modelo','量尺模式：单击起点与终点测距（按 Shift 锁定正交）':'Modo medir: dos puntos (Mayús bloquea el eje)','已发布修改标注':'Anotación publicada','已选定贴图目标：':'Superficie de textura:','本地规则':'Reglas locales','内核 ':'Núcleo ',
      '群聊(':'Chat (','版本(':'Versiones (','标注(':'Anotaciones (','量尺(':'Medir (','全链路(':'Seguimiento (','人在线':' en línea','加载中':'Cargando','4层已就绪':'4 plantas listas','层已就绪':' plantas listas','待审':'revisiones','层)':' plantas)',
      '楼层与结构显示':'Plantas y estructura','隐藏吊顶':'Ocultar techos','隐藏四周墙壁':'Ocultar muros','自动慢速旋转':'Giro lento','桌面静态阴影':'Sombras en el escritorio','房间视角预设':'Vistas de las estancias','全屋去墙透视':'Casa sin muros','2F 二层':'2F Planta alta','1F 一层':'1F Planta baja','B1 夹层':'B1 Entreplanta','B2 地下室':'B2 Sótano','顾客目标与对齐状态':'Objetivos y alineación','顾客目标明细':'Objetivos del cliente','正在加载 4 层 3D 模型...':'Cargando el modelo 3D de cuatro plantas…','免费初级版 · 免注册':'Gratis · sin registro','筑境 4D · ArchiSpace':'ArchiSpace 4D','空间概览':'Resumen del espacio','确认身份并同步空间':'Confirmar identidad y sincronizar','阻断':'Bloqueante','重要':'Importante','建议':'Sugerencia','严重度':'Gravedad','依据':'Base','材料温度板':'Ambiente de materiales','使用指南':'Guía','漫游/旋转视角 (1)':'Recorrido / girar la vista (1)','拖动任意物件查看内部，松手自动弹回原位 (2)':'Arrastra un objeto para mirar dentro (2)','点击柜门/抽屉原地开合 (3)':'Toca una puerta o un cajón (3)','点击模型任意处添加修改标注 (4)':'Toca el modelo para anotar (4)','两点精确量尺 mm (5)':'Mide dos puntos, en mm (5)','查看免费版与专业协作版功能对比':'Comparar gratis y Pro','沿真实门洞与楼梯自动漫游全屋':'Recorrer puertas y escaleras','显示或隐藏前院/后院/下沉花园':'Mostrar u ocultar los jardines','楼层与房间视角':'Plantas y vistas de las estancias','不改就无法施工或使用':'Sin el cambio no se puede ejecutar','影响使用或观感，需要修改':'Afecta al uso o al aspecto','建议优化':'Mejora sugerida','继续免注册免费体验':'Seguir sin registro','关闭版本对比窗口':'Cerrar la comparación','删除量尺':'Eliminar medida','尺寸来源':'Origen de las medidas','修改所在版本':'Versión del cambio'
    },
    nl: {
      '语言':'Taal','版本权益':'Abonnementen','实景导览':'Rondleiding','隐藏花园':'Tuin verbergen','显示花园':'Tuin tonen','开始协作':'Samenwerking starten','收起协作':'Samenwerking sluiten','视角 / 楼层':'Weergave / Verdiepingen','目标':'Doel','状态':'Status','详情':'Details','切换':'Wisselen','需求':'Eisen','群聊':'Chat','造价':'Kosten','体检':'Analyse','工作室':'Studio','造物':'Maken','版本':'Versies','标注':'Aantekeningen','量尺':'Meten','全链路':'Traject','上一段':'Vorige','暂停':'Pauze','继续':'Doorgaan','下一段':'Volgende','退出':'Afsluiten','关闭':'Sluiten',
      '身份':'Identiteit','在线':'Online','免费体验访客':'Gast','免注册畅用':'Gratis toegang','切换身份':'Rol wisselen','未连接':'Niet verbonden','漫游':'Rondgang','拖动透视':'Naar binnen kijken','开关柜门':'Kasten openen','闭合复位':'Sluiten','添加':'Toevoegen','提交':'Verzenden','发送':'Verzenden','取消':'Annuleren','清除':'Wissen','删除':'Verwijderen','确认':'Bevestigen','驳回':'Afwijzen','定位查看':'Ga ernaartoe','定位到该空间':'Ga naar deze ruimte','导出 CSV':'CSV exporteren','+ 建档':'+ Toevoegen','保存':'Opslaan','刷新':'Vernieuwen','打开':'Openen','复制':'Kopiëren',
      '4D 设计协同':'4D-ontwerpcoördinatie','项目工作台':'Projectruimte','需求 → 设计 → 造价 → 交付':'Behoefte → Ontwerp → Kosten → Oplevering','实时':'Live',' · 标注 ':' · Aantekeningen ','询问这栋房子的尺寸、层高、楼梯、材质、进度或造价…':'Vraag naar maten, hoogtes, trappen, materialen, voortgang of kosten…',
      '客户最新需求清单':'Laatste wensen van de klant','新增客户需求...':'Nieuwe wens…','供应商细节待办与确认事项':'Leveranciersdetails ter bevestiging','供应商提交待确认细节...':'Detail ter bevestiging toevoegen…','标为待确认':'Markeer als open','标为已完成':'Markeer als klaar','确认细节':'Detail bevestigen','重开确认':'Opnieuw openen',
      '登录后可群聊（输入 @ 可提醒群里成员），或点选任意构件添加修改标注。':'Meld je aan om te chatten (met @) of tik een onderdeel aan om een wijziging te markeren.','输入群聊消息，@ 可提醒小伙伴...':'Schrijf een bericht; @ om iemand te noemen…',
      '图生 3D 物件 / 纹理原样平铺':'Afbeelding naar 3D / originele textuur','未选中构件（点击模型任意处即可选定贴图表面）':'Geen onderdeel gekozen — klik een vlak in het model.','上传参考图片或材质纹理：':'Upload een referentieafbeelding of textuur:','宽 W (mm)':'Breedte B (mm)','深 D (mm)':'Diepte D (mm)','高 H (mm)':'Hoogte H (mm)','生成 3D 放入空间':'3D-object maken','原样平铺到选中面':'Op het vlak herhalen','当前预览草稿（未同步基础版）':'Huidig concept (nog niet in de basis)','更新尺寸':'Maten bijwerken','旋转45°':'45° draaien','一键取消':'Annuleren','保存个人版本并提交总监审批':'Eigen versie opslaan en ter goedkeuring sturen','必填：请填写修改/放置原因...':'Verplicht: reden van de wijziging…','描述要生成的 3D 物品或纹理用途':'Beschrijf het 3D-object of de textuur',
      '免费体验专业版':'Pro gratis proberen','历史版本永久保留':'Versiegeschiedenis blijft bewaard','当前基础版本':'Huidige basisversie','暂无修改标注。点击模型任意位置选择「标注修改」或切换顶部「标注」即可记录。':'Nog geen aantekeningen. Kies een onderdeel of de modus Aantekeningen.','按住 Shift 可锁定水平/垂直轴':'Houd Shift ingedrukt om de as te vergrendelen','清空全部':'Alles wissen','暂无量尺记录。切换到「量尺」依次点击两点即可精确测量（mm）。':'Nog geen maten. Kies Meten en klik twee punten.','实时重算':'Opnieuw berekenen','实时 3D 模拟':'Live 3D-simulatie','渲染 3D 门扇扫掠':'3D-deurzwaai tonen','按建议横移避让':'Voorgestelde verschuiving toepassen','长 W cm':'Lengte B cm','深 D cm':'Diepte D cm','偏移 X cm':'Verschuiving X cm','门宽 cm':'Deurbreedte cm',
      'Kept 全链路构件追踪 (设计→拆单→生产→落地)':'Kept-traject (ontwerp → productie → plaatsing)','新增追踪构件名称...':'Naam van het nieuwe onderdeel…','上传木作体块':'Model uploaden','上传 CAD 图纸':'CAD-tekening uploaden','抽帧并置入 3D 锚点':'Beelden uit video plaatsen','构件操作栏':'Acties voor het onderdeel','构件':'Onderdeel','取消选中构件':'Selectie opheffen','标注修改':'Wijziging markeren','换平铺贴图':'Textuur wijzigen','问AI此构件':'Vraag de AI','房屋智能解答':'Antwoord over het huis','关闭解答':'Antwoord sluiten','快捷提问':'Snelle vragen','房屋智能问答':'Vragen over het huis','询问':'Vragen','添加三维修改标注':'3D-aantekening toevoegen','构件信息':'Informatie','发布标注':'Aantekening plaatsen',
      '拖动透视已开启：按住任意构件拖开查看，松手自动回原位':'Naar binnen kijken staat aan: sleep een onderdeel, het veert terug','开关柜门模式：单击柜门、抽屉或家具原地开合':'Kastmodus: tik een deur, lade of meubel aan','标注模式：单击模型任意位置添加修改点':'Aantekenmodus: tik een punt in het model aan','量尺模式：单击起点与终点测距（按 Shift 锁定正交）':'Meetmodus: begin en einde (Shift vergrendelt de as)','已发布修改标注':'Aantekening geplaatst','已选定贴图目标：':'Textuurvlak gekozen:','本地规则':'Lokale regels','内核 ':'Kern ',
      '群聊(':'Chat (','版本(':'Versies (','标注(':'Aantekeningen (','量尺(':'Meten (','全链路(':'Traject (','人在线':' online','加载中':'Laden','4层已就绪':'4 verdiepingen gereed','层已就绪':' verdiepingen gereed','待审':'reviews','层)':' lagen)',
      '楼层与结构显示':'Verdiepingen en constructie','隐藏吊顶':'Plafonds verbergen','隐藏四周墙壁':'Buitenmuren verbergen','自动慢速旋转':'Langzaam draaien','桌面静态阴影':'Schaduwen op de computer','房间视角预设':'Kamerweergaven','全屋去墙透视':'Hele huis zonder muren','2F 二层':'2F Bovenverdieping','1F 一层':'1F Begane grond','B1 夹层':'B1 Tussenvloer','B2 地下室':'B2 Kelder','顾客目标与对齐状态':'Doelen en afstemming','顾客目标明细':'Doelen van de klant','正在加载 4 层 3D 模型...':'Het 3D-model van vier verdiepingen wordt geladen…','免费初级版 · 免注册':'Gratis · zonder account','筑境 4D · ArchiSpace':'ArchiSpace 4D','空间概览':'Ruimteoverzicht','确认身份并同步空间':'Identiteit bevestigen en synchroniseren','阻断':'Blokkerend','重要':'Belangrijk','建议':'Suggestie','严重度':'Ernst','依据':'Basis','材料温度板':'Materiaalsfeer','使用指南':'Gids','漫游/旋转视角 (1)':'Rondgang / weergave draaien (1)','拖动任意物件查看内部，松手自动弹回原位 (2)':'Sleep een object om naar binnen te kijken (2)','点击柜门/抽屉原地开合 (3)':'Tik een kastdeur of lade aan (3)','点击模型任意处添加修改标注 (4)':'Tik het model aan om te markeren (4)','两点精确量尺 mm (5)':'Twee punten meten, in mm (5)','查看免费版与专业协作版功能对比':'Gratis en Pro vergelijken','沿真实门洞与楼梯自动漫游全屋':'Door deuren en trappen lopen','显示或隐藏前院/后院/下沉花园':'Tuinen tonen of verbergen','楼层与房间视角':'Verdiepingen en kamerweergaven','不改就无法施工或使用':'Zonder wijziging niet uitvoerbaar','影响使用或观感，需要修改':'Beïnvloedt gebruik of uitstraling','建议优化':'Verbetering voorstellen','继续免注册免费体验':'Doorgaan zonder account','关闭版本对比窗口':'Vergelijking sluiten','删除量尺':'Maat verwijderen','尺寸来源':'Bron van de maten','修改所在版本':'Versie van de wijziging'
    }
  };
  const PHRASE_KEYS = Object.fromEntries(Object.entries(PHRASES).map(([code, map]) => [
    code,
    Object.keys(map)
      .filter((key) => key.length >= 8 || key.endsWith('(') || ['人在线', '加载中', '4层已就绪', '层已就绪', '待审', ' · 标注 ', '层)'].includes(key))
      .sort((a, b) => b.length - a.length)
  ]));

  function englishFrom(source) {
    if (!source) return source;
    const direct = EN_EXACT[source];
    if (direct) return direct;
    let result = source;
    for (const [from, to] of EN_PARTS) result = result.split(from).join(to);
    return result;
  }

  const TOUR_LABELS = {
    en: {
      '全屋鸟瞰':'Whole-home overview','1F 入户门外':'Outside the front door','1F 玄关':'Foyer','1F 客厅':'Living room','1F 客卫':'Guest bathroom','1F 餐厅':'Dining room','1F 厨房':'Kitchen','1F 西侧门厅':'West entrance','B1 夹层书房':'Mezzanine study','B2 挑空客厅':'Double-height lounge','B2 酒架':'Wine wall','2F 次卧':'Guest bedroom','2F 次卫':'Guest bathroom','2F 主卧':'Main bedroom','2F 衣帽间':'Dressing room','2F 主卫':'Main bathroom','2F 儿童房':"Child's room",'2F 儿童卫生间':"Child's bathroom",'2F 儿童衣帽间':"Child's dressing room",'2F 洗衣间':'Laundry'
    },
    de: {
      '全屋鸟瞰':'Ganzes Haus','1F 入户门外':'Vor der Haustür','1F 玄关':'Diele','1F 客厅':'Wohnzimmer','1F 客卫':'Gästebad','1F 餐厅':'Esszimmer','1F 厨房':'Küche','1F 西侧门厅':'Westlicher Eingang','B1 夹层书房':'Arbeitszimmer im Zwischengeschoss','B2 挑空客厅':'Hohes Untergeschoss','B2 酒架':'Weinwand','2F 次卧':'Gästezimmer','2F 次卫':'Gästebad','2F 主卧':'Hauptschlafzimmer','2F 衣帽间':'Ankleide','2F 主卫':'Hauptbad','2F 儿童房':'Kinderzimmer','2F 儿童卫生间':'Kinderbad','2F 儿童衣帽间':'Kinder-Ankleide','2F 洗衣间':'Waschraum'
    },
    fr: {
      '全屋鸟瞰':'Vue de toute la maison','1F 入户门外':'Devant la porte','1F 玄关':'Entrée','1F 客厅':'Séjour','1F 客卫':'Toilettes invités','1F 餐厅':'Salle à manger','1F 厨房':'Cuisine','1F 西侧门厅':'Entrée ouest','B1 夹层书房':'Bureau en mezzanine','B2 挑空客厅':'Séjour en double hauteur','B2 酒架':'Mur à vin','2F 次卧':'Chambre d’amis','2F 次卫':'Salle d’eau','2F 主卧':'Chambre principale','2F 衣帽间':'Dressing','2F 主卫':'Salle de bain principale','2F 儿童房':'Chambre d’enfant','2F 儿童卫生间':'Salle d’eau enfant','2F 儿童衣帽间':'Dressing enfant','2F 洗衣间':'Buanderie'
    },
    it: {
      '全屋鸟瞰':'Tutta la casa','1F 入户门外':'Davanti alla porta','1F 玄关':'Ingresso','1F 客厅':'Soggiorno','1F 客卫':'Bagno ospiti','1F 餐厅':'Sala da pranzo','1F 厨房':'Cucina','1F 西侧门厅':'Ingresso ovest','B1 夹层书房':'Studio nel soppalco','B2 挑空客厅':'Soggiorno a doppia altezza','B2 酒架':'Parete dei vini','2F 次卧':'Camera ospiti','2F 次卫':'Bagno ospiti','2F 主卧':'Camera principale','2F 衣帽间':'Cabina armadio','2F 主卫':'Bagno principale','2F 儿童房':'Camera dei bambini','2F 儿童卫生间':'Bagno dei bambini','2F 儿童衣帽间':'Cabina armadio bambini','2F 洗衣间':'Lavanderia'
    },
    es: {
      '全屋鸟瞰':'Toda la casa','1F 入户门外':'Ante la puerta','1F 玄关':'Recibidor','1F 客厅':'Salón','1F 客卫':'Aseo de invitados','1F 餐厅':'Comedor','1F 厨房':'Cocina','1F 西侧门厅':'Entrada oeste','B1 夹层书房':'Estudio en altillo','B2 挑空客厅':'Estar de doble altura','B2 酒架':'Muro de vinos','2F 次卧':'Dormitorio de invitados','2F 次卫':'Baño de invitados','2F 主卧':'Dormitorio principal','2F 衣帽间':'Vestidor','2F 主卫':'Baño principal','2F 儿童房':'Dormitorio infantil','2F 儿童卫生间':'Baño infantil','2F 儿童衣帽间':'Vestidor infantil','2F 洗衣间':'Lavadero'
    },
    nl: {
      '全屋鸟瞰':'Heel het huis','1F 入户门外':'Voor de voordeur','1F 玄关':'Hal','1F 客厅':'Woonkamer','1F 客卫':'Gasten-wc','1F 餐厅':'Eetkamer','1F 厨房':'Keuken','1F 西侧门厅':'Westelijke entree','B1 夹层书房':'Werkkamer op de entresol','B2 挑空客厅':'Hoge kelderkamer','B2 酒架':'Wijnwand','2F 次卧':'Logeerkamer','2F 次卫':'Gastenbadkamer','2F 主卧':'Hoofdslaapkamer','2F 衣帽间':'Kleedkamer','2F 主卫':'Hoofdbadkamer','2F 儿童房':'Kinderkamer','2F 儿童卫生间':'Kinderbadkamer','2F 儿童衣帽间':'Kinderkleedkamer','2F 洗衣间':'Wasruimte'
    }
  };

  function localize(source) {
    const trimmed = String(source == null ? '' : source).trim();
    if (!trimmed || currentLanguage === 'zh') return trimmed;
    const tourHit = TOUR_LABELS[currentLanguage] && TOUR_LABELS[currentLanguage][trimmed];
    if (tourHit) return tourHit;
    if (currentLanguage === 'en') return englishFrom(trimmed);
    const pack = PHRASES[currentLanguage];
    if (!pack) return trimmed;
    if (pack[trimmed]) return pack[trimmed];
    let result = trimmed;
    for (const key of PHRASE_KEYS[currentLanguage]) {
      if (result.includes(key)) result = result.split(key).join(pack[key]);
    }
    return result;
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
    currentLanguage = LANGUAGES.some(([value]) => value === code) ? code : 'zh';
    document.documentElement.lang = currentLanguage === 'zh' ? 'zh-CN' : currentLanguage;
    const titles = {
      zh: '筑境 4D · 在线 3D 户型漫游与空间分析',
      en: 'ArchiSpace 4D | Online 3D Home Tour and Spatial Analysis'
    };
    document.title = titles[currentLanguage]
      || `ArchiSpace 4D · ${LANGUAGES.find(([value]) => value === currentLanguage)[1]}`;
    const select = document.getElementById('language-select');
    if (select) {
      select.value = currentLanguage;
      select.setAttribute('aria-label', localize('语言'));
      select.title = localize('语言');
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
    const known = LANGUAGES.some(([value]) => value === saved);
    setLanguage(requested || (known ? saved : '') || 'zh', false);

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
