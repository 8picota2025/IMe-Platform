/**
 * Copias JA, DE y KO de la landing INVIMA para fabricantes.
 * La versión china vive en su propio archivo y no se genera desde aquí.
 */
import type { InvimaLandingCopy } from './invima-landing-copy';

const GUIDES_JA = [
  { title: 'INVIMAガイド（英語）', href: '/en/knowledge/topic/invima-regulation/' },
  {
    title: '生物医学機器のINVIMA登録（英語）',
    href: '/en/knowledge/invima-registration-biomedical-equipment/',
  },
  {
    title: '医療機器購入時のINVIMAチェックリスト（英語）',
    href: '/en/knowledge/invima-checklist-buying-medical-equipment/',
  },
];

const GUIDES_DE = [
  { title: 'INVIMA-Leitfäden (Englisch)', href: '/en/knowledge/topic/invima-regulation/' },
  {
    title: 'INVIMA-Registrierung biomedizinischer Geräte (Englisch)',
    href: '/en/knowledge/invima-registration-biomedical-equipment/',
  },
  {
    title: 'INVIMA-Checkliste für den Gerätekauf (Englisch)',
    href: '/en/knowledge/invima-checklist-buying-medical-equipment/',
  },
];

const GUIDES_KO = [
  { title: 'INVIMA 안내서(영어)', href: '/en/knowledge/topic/invima-regulation/' },
  {
    title: '생체의공학 장비 INVIMA 등록(영어)',
    href: '/en/knowledge/invima-registration-biomedical-equipment/',
  },
  {
    title: '의료기기 구매 INVIMA 점검표(영어)',
    href: '/en/knowledge/invima-checklist-buying-medical-equipment/',
  },
];

export const JA: InvimaLandingCopy = {
  heroAlt: 'INVIMA登録の準備に用いる技術資料と医療機器',
  title: '海外メーカー向け INVIMA 医療機器登録サービス',
  description:
    'コロンビアで医療機器・生物医学機器を販売したい海外メーカー向けの INVIMA 衛生登録サービス。製品の初期評価を依頼できます。',
  h1: '海外の医療機器メーカー向け INVIMA 登録サービス',
  lead: 'I-ME は、中国をはじめとする海外メーカーがコロンビアで医療機器や生物医学機器を販売するための準備を支援します。製品評価、申請書類、登録名義人・輸入者・CCAA の選択肢を扱います。判断は INVIMA が行います。',
  primaryCta: '製品評価を依頼する',
  whatsappCta: 'WhatsApp +57 313 724 7353',
  whatsappPrefill:
    'こんにちは。医療機器メーカーです。製品の INVIMA 登録について I-ME に評価を依頼したいです。',
  trust: [
    'International Medical Enterprise IME S.A.S.',
    'NIT 901871720-1',
    'CR 43 A 1 50、メデジン',
    '生物医学機器の輸入・販売',
  ],
  audienceTitle: 'このサービスの対象',
  audience: [
    {
      title: 'コロンビアに拠点がないメーカー',
      body: '国外で製造しており、販売前に登録、名義人、輸入者の道筋を整理する必要があります。',
    },
    {
      title: '販売店を通じて販売しているメーカー',
      body: '第三者経由で市場に出ており、登録名義人と輸入の組み立てを確認したい場合です。',
    },
    {
      title: '登録が第三者名義になっている',
      body: '登録はあるがメーカー名義ではありません。案件ごとに名義人と輸入者の選択肢を確認します。',
    },
    {
      title: 'まずコロンビア、その後に周辺国',
      body: 'コロンビアを最初の市場にしたい場合です。コロンビアの登録はコロンビアで有効です。他国での扱いは提案時に確認します。',
    },
  ],
  servicesTitle: 'I-ME が行うこと',
  servicesIntro:
    '正確な範囲は、製品、型式、手元の書類を確認したあとに確定します。このページでは料金を掲載しません。',
  services: [
    {
      title: '登録名義人',
      body: 'メーカーが名義人になれるか、申請にどの現地当事者が必要かを確認します。',
    },
    {
      title: '輸入者',
      body: '輸入者の役割と、名義人およびコロンビアへの持ち込みとの関係を整理します。',
    },
    {
      title: 'CCAA',
      body: 'CCAA は INVIMA が交付する保管・調整能力証明（CCAA）です。医療機器を輸入し販売する事業所は、保管・調整能力の要件を満たす必要があります。',
    },
    { title: '分類と経路', body: 'クラスが経路を示します。管理技術に当たらないクラス I および IIa の機器は自動の衛生登録、管理技術に当たらないクラス IIb および III の機器は技術評価を伴う衛生登録が必要です。中古または再生品を含む管理技術の生物医学機器は販売許可が必要です。クラスはメーカーが申告します。' },
    { title: '申請書類', body: '手元の書類と不足を確認し、提出前に書類を整えます。' },
    { title: '更新と変更', body: '合意した範囲で、登録の更新と変更を支援します。' },
    {
      title: '輸入者の変更',
      body: '登録と現行規則が許す場合、変更手続きで輸入者を追加または変更する方法を確認します。',
    },
  ],
  processTitle: '進め方',
  process: [
    { title: '診断', body: 'メーカー、国、製品種別、型式、すでにお持ちの証明を送ってください。' },
    {
      title: '分類と経路',
      body: '想定されるクラスと、評価すべき登録経路を確認します。案内であり、INVIMA の決定ではありません。',
    },
    {
      title: '書類確認',
      body: '自由販売証明などの証明、メーカー授権、品質、技術資料、表示を案件の要件と照合します。',
    },
    { title: '準備と提出', body: '提案の範囲で書類を整え、名義人、輸入者、提出を調整します。' },
    {
      title: 'フォロー',
      body: '合意した照会や補正に対応します。当局の期限は I-ME が決めるものではありません。',
    },
  ],
  chinaTitle: '中国で製造している場合',
  chinaBody:
    'コロンビアで販売するには INVIMA 登録が必要でも、現地チームがないメーカーは少なくありません。出発点は個別の製品であり、汎用のひな形ではありません。',
  chinaPoints: [
    '型式、使用目的、CE・FDA など既存の販売証明の有無を知らせてください。',
    '自由販売証明など、外国で発行された公文書はアポスティーユまたは領事認証と合法化が必要で、スペイン語でない場合は公式翻訳が必要です。',
    '対応言語は英語とスペイン語です。技術資料を受け取る前に、秘密保持契約（NDA）を締結できます。申請言語は手続きの要件に従います。',
    '最初の一歩は評価です。範囲、名義人と輸入者の組み立て、提案はその後に確定します。',
  ],
  rolesTitle: '名義人、輸入者、CCAA',
  rolesBody: [
    '名義人は衛生登録に記載される当事者です。メーカーは機器を製造します。輸入者は製品をコロンビアに持ち込みます。これらの役割は同じ当事者のことも、別の当事者のこともあります。',
    '名義人と輸入者は最初に決める必要があります。それによって書類と授権書が変わるためです。I-ME は輸入者および販売者として、必要な場合は登録の名義人として関与できます。I-ME は独占販売者ではなく、もう一つの販売者でありたいと考えています。メーカーのブランドがコロンビアでできるだけ伸びるようにするためです。I-ME はブランドの登録の所有者ではありません。',
    'CCAA は INVIMA が交付する保管・調整能力証明（CCAA）です。医療機器を輸入し販売する事業所は、保管・調整能力の要件を満たす必要があります。I-ME は CCAA（保管・調整能力証明）を持っています。輸入の組み立てに特別な事情がある場合は、製品と現行規則に照らして確認します。',
  ],
  docsTitle: 'よく求められる書類',
  docsIntro:
    '参考リストです。すべての製品が同じ書類を求めるわけではありません。最終リストは評価で確認します。',
  docs: [
    '自由販売証明には、型式とメーカーを正確に記載する必要があります。原産国の権限ある当局が発行します。製品が原産国で販売されていない場合は、参照国の証明、または規則が認める権限当局の文書。輸出証明は自由販売証明の代わりにはなりません。',
    '名義人がメーカー自身でない場合の、メーカー授権または委任。',
    '案件が求める場合の、メーカーの品質証明。',
    '製品の技術資料と使用目的。',
    '表示と取扱説明。容器の表示には、求められる最小限の情報をスペイン語で記載し、添付文書がある場合はスペイン語でなければなりません。輸入機器では、表示、包装または取扱説明に、輸入者またはメーカーが授権した代表者の名称と住所も含める必要があります。',
  ],
  faqTitle: 'よくある質問',
  faqs: [
    {
      q: '海外メーカーは衛生登録の名義人になれますか？',
      a: '海外メーカーは、政令が明示していなくても、実務上は名義人として記載され得ます。コロンビアで販売するには、さらにメーカーが輸入または販売する者を授権する必要があり、通常それはコロンビアの事業所です。I-ME は評価でその経路を確認します。',
    },
    {
      q: 'コロンビアに会社や輸入者が必要ですか？',
      a: 'コロンビアで輸入・販売するには、通常、認められた輸入者が必要です。名義人や代表として現地法人も必要かは、評価で決めます。すべてのメーカーに共通する組み立てはありません。',
    },
    {
      q: 'CCAA とは何ですか。誰が持つ必要がありますか？',
      a: 'CCAA は INVIMA が交付する保管・調整能力証明（CCAA）です。医療機器を輸入し販売する事業所は、保管・調整能力の要件を満たす必要があります。I-ME は CCAA（保管・調整能力証明）を持っています。輸入の組み立てに特別な事情がある場合は、製品と現行規則に照らして確認します。',
    },
    {
      q: 'どの書類が必要で、何語ですか？',
      a: '一般的には自由販売証明、メーカー授権、技術的根拠、製品情報が含まれます。申請書類はスペイン語です。公文書がスペイン語でない場合、公式翻訳が必要です。技術情報または科学情報は、スペイン語の公式翻訳を付けて英語で提出できます。正確なリストは製品ごとに確認します。',
    },
    {
      q: '書類にアポスティーユは必要ですか？',
      a: '自由販売証明など、外国で発行された公文書はアポスティーユまたは領事認証と合法化が必要で、スペイン語でない場合は公式翻訳が必要です。',
    },
    {
      q: 'すでに FDA や CE がある場合も INVIMA 登録は必要ですか？',
      a: 'FDA や CE は根拠になり得ますが、INVIMA 登録の代わりにはならず、それだけで簡易経路にもなりません。各製品はコロンビアの現行規則で評価します。',
    },
    {
      q: '製品はどのように分類されますか？',
      a: 'コロンビアでは、リスクと適用規則によりクラス I、IIa、IIb、III に分かれます。クラスが経路を示します。管理技術に当たらないクラス I および IIa の機器は自動の衛生登録、管理技術に当たらないクラス IIb および III の機器は技術評価を伴う衛生登録が必要です。中古または再生品を含む管理技術の生物医学機器は販売許可が必要です。クラスはメーカーが申告します。「自動」は、その後の確認がないという意味ではありません。',
    },
    {
      q: '登録にはどのくらいかかりますか？',
      a: '単一の期間も、保証された期間もありません。クラス、書類の質、当局の照会が影響します。提案に示す目安の日程は、I-ME のサービス準備を説明するものです。INVIMA が登録を交付する日付ではありません。',
    },
    {
      q: '費用はいくらですか？',
      a: 'このページでは金額を掲載しません。INVIMA の公式手数料は I-ME のサービスとは別です。支援費用は、製品、型式、書類に基づき提案で確認します。',
    },
    {
      q: '登録の有効期間はどのくらいですか？',
      a: 'INVIMA の FAQ は、2005 年政令 4725 に基づき、医療機器と生物医学機器の有効期間を 10 年としています。目安であり、現行規則と個別の処分で確認します。',
    },
    {
      q: '登録の更新や変更はどうしますか？',
      a: '更新と変更は現行規則に従い、規則が求める登録状態で手続きします。時期と書類は提案で確認します。固定の日程は掲載しません。',
    },
    {
      q: '輸入者を変更できますか？',
      a: '輸入の権利と名義は別のものです。メーカーは同じ登録のもとで複数の輸入者を授権できます。多くの場合、登録の変更により輸入者を追加または変更できます。現行の処分と新しい輸入者の書類を確認する必要があります。サービス範囲に含まれる場合、I-ME がその変更を評価します。',
    },
    {
      q: 'INVIMA は誰の名義で登録を交付しますか？',
      a: 'INVIMA は名義人の名前で登録を交付します。手続きを行う者は登録の所有者にはならず、他国の登録がコロンビアへ移ることもありません。',
    },
    {
      q: '複数の型式を一つの登録にまとめられますか？',
      a: '名義人、メーカー、リスククラス、一般的名称、使用目的が同じで、違いが安全性に影響しない場合、複数の型式を一つの登録にまとめられます（2005 年政令 4725 第 28 条、および通達 500-1298-2013）。そうでない場合、各型式にそれぞれの登録が必要です。',
    },
    {
      q: 'I-ME は承認を保証しますか？',
      a: 'いいえ。I-ME は申請の準備と支援を行います。判断は INVIMA が行います。承認、期間、規制上の結果は約束しません。',
    },
    {
      q: 'I-ME はコロンビアで機器の販売もしますか？',
      a: 'I-ME は生物医学機器の輸入者であり販売者です。独占ではなく、もう一つの販売者でありたいと考えています。メーカーのブランドがコロンビアでできるだけ伸びるようにするためです。販売は登録とは別に評価し、登録の代わりにはなりません。I-ME はブランドの登録の所有者ではありません。',
    },
  ],
  guidesTitle: '参考ガイド',
  guides: GUIDES_JA,
  formTitle: '製品評価を依頼する',
  formIntro:
    '会社、国、メーカー、製品種別、型式を記入してください。可能な範囲と次の一歩を返信します。サービス内容は提案で確定します。',
  closeTitle: '製品についてご連絡ください',
  closeBody:
    'International Medical Enterprise IME S.A.S. · CR 43 A 1 50, Medellín · +57 313 724 7353 · info@i-me.com.co · NIT 901871720-1',
  companyLine: '拠点はメデジンです。フォーム、メール、WhatsApp で連絡できます。',
  langNavLabel: 'このページの言語',
  form: {
    legend: 'メーカーと製品',
    name: '氏名',
    company: '会社名',
    country: '国',
    countryPlaceholder: '例：中国、ドイツ、日本…',
    email: '会社メール',
    phone: '電話または WhatsApp',
    manufacturer: 'メーカー / ブランド',
    productType: '製品種別',
    productPlaceholder: '例：生体情報モニタ、オートクレーブ…',
    skus: '型式または参照',
    skusPlaceholder: '例：3、12、40…',
    requestType: '依頼の種類',
    select: '選択…',
    timeline: '時期',
    timeline03: '0〜3か月',
    timeline412: '4〜12か月',
    timelineExplore: '初期検討',
    message: 'メッセージ',
    messagePlaceholder: '使用目的、CE、FDA、自由販売証明、準備済みの資料…',
    consentBefore: 'この規制評価について連絡を受けることに同意します。',
    privacy: 'プライバシーポリシー',
    consentAnd: 'および',
    habeas: '個人データに関する同意',
    consentAfter: 'に従います。',
    whatsappFallback: 'WhatsApp を開く',
    aria: 'INVIMA メーカー評価フォーム',
  },
  projectOptions: [
    { value: 'evaluacion_producto', label: '製品評価 / 登録経路' },
    { value: 'cotizar_acompanamiento', label: 'INVIMA 支援の見積' },
    { value: 'esquema_importador', label: '名義人 / 輸入者 / CCAA の整理' },
    { value: 'expediente', label: '書類の確認または準備' },
  ],
};

export const DE: InvimaLandingCopy = {
  heroAlt: 'Technische Unterlagen und Medizinprodukte für die INVIMA-Registrierung',
  title: 'INVIMA-Registrierung für ausländische Medizinproduktehersteller',
  description:
    'INVIMA-Registrierung für Hersteller, die Medizinprodukte und biomedizinische Geräte in Kolumbien verkaufen möchten. Produktbewertung anfragen.',
  h1: 'INVIMA-Registrierung für ausländische Hersteller von Medizinprodukten',
  lead: 'I-ME begleitet Hersteller aus China und anderen Ländern, die Medizinprodukte und biomedizinische Geräte in Kolumbien verkaufen möchten. Der Service umfasst die Produktbewertung, das Dossier sowie Optionen zu Inhaber, Importeur und CCAA. Die Entscheidung trifft INVIMA.',
  primaryCta: 'Bewertung meines Produkts anfragen',
  whatsappCta: 'WhatsApp +57 313 724 7353',
  whatsappPrefill:
    'Guten Tag, ich bin Hersteller und möchte die INVIMA-Registrierung meines Produkts mit I-ME prüfen lassen.',
  trust: [
    'International Medical Enterprise IME S.A.S.',
    'NIT 901871720-1',
    'CR 43 A 1 50, Medellín',
    'Importeur und Händler biomedizinischer Geräte',
  ],
  audienceTitle: 'Für wen dieser Service ist',
  audience: [
    {
      title: 'Hersteller ohne Präsenz in Kolumbien',
      body: 'Sie fertigen außerhalb des Landes und brauchen vor dem Verkauf einen klaren Weg für Registrierung, Inhaber und Importeur.',
    },
    {
      title: 'Hersteller mit Vertrieb über einen Händler',
      body: 'Ihre Geräte erreichen den Markt über einen Dritten, und Sie möchten prüfen, wer Inhaber ist und wie der Import aufgesetzt ist.',
    },
    {
      title: 'Registrierung auf den Namen eines Dritten',
      body: 'Eine Registrierung besteht, aber nicht auf den Hersteller. Wir prüfen Inhaber- und Importeur-Optionen für diesen Fall.',
    },
    {
      title: 'Zuerst Kolumbien, danach die Region',
      body: 'Sie möchten Kolumbien als ersten Markt. Eine kolumbianische Registrierung gilt in Kolumbien. Der Umfang in anderen Ländern wird im Angebot bestätigt.',
    },
  ],
  servicesTitle: 'Was I-ME leistet',
  servicesIntro:
    'Der genaue Umfang wird bestätigt, nachdem wir Produkt, Modelle und vorhandene Unterlagen gesehen haben. Diese Seite nennt keine Preise.',
  services: [
    {
      title: 'Inhaber der Registrierung',
      body: 'Wir prüfen, ob der Hersteller als Inhaber genannt werden kann und welche lokale Partei die Einreichung braucht.',
    },
    {
      title: 'Importeur',
      body: 'Wir klären die Rolle des Importeurs und seinen Bezug zum Inhaber und zur Einfuhr nach Kolumbien.',
    },
    {
      title: 'CCAA',
      body: 'Das CCAA ist das von INVIMA ausgestellte Zertifikat über Lager- und Konditionierungskapazität. Betriebe, die Medizinprodukte einführen und vertreiben, müssen die Anforderungen an Lager- und Konditionierungskapazität erfüllen.',
    },
    {
      title: 'Klassifizierung und Weg',
      body: 'Die Klasse zeigt den Weg: Produkte der Klassen I und IIa, die keine kontrollierte Technologie sind, brauchen eine automatische Gesundheitsregistrierung, und Produkte der Klassen IIb und III, die keine kontrollierte Technologie sind, eine Gesundheitsregistrierung mit technischer Bewertung. Biomedizinische Geräte kontrollierter Technologie, einschließlich gebrauchter oder wiederaufbereiteter Geräte, brauchen eine Vermarktungserlaubnis. Die Klasse erklärt der Hersteller.',
    },
    {
      title: 'Dossier',
      body: 'Wir prüfen vorhandene Unterlagen, Lücken und die Vorbereitung des Dossiers vor der Einreichung.',
    },
    {
      title: 'Verlängerung und Änderungen',
      body: 'Wir begleiten Verlängerungen und Änderungen, wenn sie zum vereinbarten Umfang gehören.',
    },
    {
      title: 'Wechsel des Importeurs',
      body: 'Wir prüfen, wie Importeure per Änderung ergänzt oder gewechselt werden können, wenn Registrierung und Regeln das zulassen.',
    },
  ],
  processTitle: 'So arbeiten wir',
  process: [
    {
      title: 'Diagnose',
      body: 'Sie senden Hersteller, Land, Produktart, Modelle und die Zertifikate, die Sie bereits haben.',
    },
    {
      title: 'Klassifizierung und Weg',
      body: 'Wir prüfen die wahrscheinliche Klasse und den zu bewertenden Registrierungsweg. Das ist eine Orientierung, keine Entscheidung von INVIMA.',
    },
    {
      title: 'Dokumentenprüfung',
      body: 'Wir gleichen Freiverkaufszertifikat oder andere Zertifikate, Herstellerautorisierung, Qualität, technische Unterlagen und Kennzeichnung mit dem Fall ab.',
    },
    {
      title: 'Vorbereitung und Einreichung',
      body: 'Wir bereiten das Dossier vor und koordinieren Inhaber, Importeur und Einreichung im Umfang des Angebots.',
    },
    {
      title: 'Nachverfolgung',
      body: 'Wir begleiten vereinbarte Rückfragen oder Korrekturen. Die Fristen der Behörde setzt I-ME nicht.',
    },
  ],
  chinaTitle: 'Wenn Sie in China fertigen',
  chinaBody:
    'Viele chinesische Hersteller brauchen die INVIMA-Registrierung für den Verkauf in Kolumbien und haben kein lokales Team. Ausgangspunkt ist das konkrete Produkt, keine Vorlage.',
  chinaPoints: [
    'Nennen Sie Modelle, Zweckbestimmung und ob CE, FDA oder ein anderes Verkaufszertifikat vorliegt.',
    'Amtliche Dokumente, die im Ausland ausgestellt wurden, etwa das Freiverkaufszertifikat, müssen apostilliert oder konsularisch legalisiert sein und, wenn sie nicht auf Spanisch sind, eine amtliche Übersetzung haben.',
    'Die Betreuung erfolgt auf Englisch und Spanisch. Vor dem Erhalt technischer Unterlagen bieten wir eine Geheimhaltungsvereinbarung (NDA) an. Die Einreichung erfolgt in der Sprache, die das Verfahren verlangt.',
    'Der erste Schritt ist die Bewertung. Umfang, Inhaber- und Importeur-Aufbau und das Angebot werden danach bestätigt.',
  ],
  rolesTitle: 'Inhaber, Importeur und CCAA',
  rolesBody: [
    'Der Inhaber ist die Partei auf der Gesundheitsregistrierung. Der Hersteller fertigt das Gerät. Der Importeur bringt das Produkt nach Kolumbien. Diese Rollen können zusammenfallen oder getrennt sein.',
    'Inhaber und Importeur müssen von Anfang an feststehen, weil sich dadurch die Unterlagen und das Autorisierungsschreiben ändern. I-ME kann als Importeur und Händler auftreten und, wenn nötig, als Inhaber der Registrierung. I-ME möchte ein weiterer Händler sein, kein exklusiver, damit die Marke des Herstellers in Kolumbien so weit wie möglich wachsen kann. I-ME ist nicht Eigentümer der Registrierung der Marke.',
    'Das CCAA ist das von INVIMA ausgestellte Zertifikat über Lager- und Konditionierungskapazität. Betriebe, die Medizinprodukte einführen und vertreiben, müssen die Anforderungen an Lager- und Konditionierungskapazität erfüllen. I-ME hat ein CCAA (Zertifikat über Lager- und Konditionierungskapazität). Hat Ihr Importaufbau eine Besonderheit, prüfen wir sie am Produkt und an den geltenden Regeln.',
  ],
  docsTitle: 'Übliche Unterlagen',
  docsIntro:
    'Die Liste ist orientierend. Nicht jedes Produkt braucht dieselben Unterlagen. Die endgültige Liste wird in der Bewertung bestätigt.',
  docs: [
    'Das Freiverkaufszertifikat muss genau die Modelle und den Hersteller nennen. Es wird von der zuständigen Behörde des Ursprungslands ausgestellt. Wird das Produkt im Ursprungsland nicht verkauft, das Zertifikat eines Referenzlands oder das von der Regel zugelassene Dokument der zuständigen Behörde. Ein Exportzertifikat ersetzt das Freiverkaufszertifikat nicht.',
    'Herstellerautorisierung oder Vollmacht, wenn der Inhaber nicht der Hersteller ist.',
    'Qualitätszertifikate des Herstellers, wenn der Fall sie verlangt.',
    'Technische Unterlagen und Zweckbestimmung.',
    'Kennzeichnung und Gebrauchsanweisung. Das Etikett der Verpackung muss die geforderten Mindestangaben auf Spanisch tragen, und die Packungsbeilage, soweit vorhanden, muss auf Spanisch sein. Bei eingeführten Geräten müssen Etikett, Verpackung oder Gebrauchsanweisung außerdem Namen und Anschrift des Importeurs oder des vom Hersteller bevollmächtigten Vertreters enthalten.',
  ],
  faqTitle: 'Häufige Fragen',
  faqs: [
    {
      q: 'Kann ein ausländischer Hersteller Inhaber der Gesundheitsregistrierung sein?',
      a: 'Ein ausländischer Hersteller kann in der Praxis als Inhaber genannt werden, auch wenn das Dekret dies nicht ausdrücklich sagt. Für den Verkauf in Kolumbien muss der Hersteller außerdem denjenigen bevollmächtigen, der einführt oder vertreibt; das ist in der Regel ein Betrieb in Kolumbien. I-ME prüft diesen Weg in der Bewertung.',
    },
    {
      q: 'Brauche ich ein Unternehmen oder einen Importeur in Kolumbien?',
      a: 'Für Einfuhr und Verkauf in Kolumbien ist in der Regel ein zugelassener Importeur nötig. Ob zusätzlich ein lokales Unternehmen als Inhaber oder Vertreter nötig ist, wird in der Bewertung festgelegt. Es gibt kein einheitliches Modell für alle Hersteller.',
    },
    {
      q: 'Was ist das CCAA und wer muss es haben?',
      a: 'Das CCAA ist das von INVIMA ausgestellte Zertifikat über Lager- und Konditionierungskapazität. Betriebe, die Medizinprodukte einführen und vertreiben, müssen die Anforderungen an Lager- und Konditionierungskapazität erfüllen. I-ME hat ein CCAA (Zertifikat über Lager- und Konditionierungskapazität). Hat Ihr Importaufbau eine Besonderheit, prüfen wir sie am Produkt und an den geltenden Regeln.',
    },
    {
      q: 'Welche Unterlagen brauche ich und in welcher Sprache?',
      a: 'Üblich sind Freiverkaufszertifikat, Herstellerautorisierung, technische Belege und Produktdaten. Das Dossier wird auf Spanisch eingereicht. Ist ein amtliches Dokument nicht auf Spanisch, braucht es eine amtliche Übersetzung. Technische oder wissenschaftliche Angaben dürfen auf Englisch mit amtlicher Übersetzung ins Spanische eingereicht werden. Die genaue Liste wird je Produkt bestätigt.',
    },
    {
      q: 'Müssen die Unterlagen apostilliert werden?',
      a: 'Amtliche Dokumente, die im Ausland ausgestellt wurden, etwa das Freiverkaufszertifikat, müssen apostilliert oder konsularisch legalisiert sein und, wenn sie nicht auf Spanisch sind, eine amtliche Übersetzung haben.',
    },
    {
      q: 'Wenn ich schon FDA oder CE habe, brauche ich trotzdem die INVIMA-Registrierung?',
      a: 'FDA oder CE können als Beleg dienen, ersetzen aber nicht die INVIMA-Registrierung und eröffnen allein keinen verkürzten Weg. Jedes Produkt wird nach den geltenden kolumbianischen Regeln bewertet.',
    },
    {
      q: 'Wie wird mein Produkt klassifiziert?',
      a: 'In Kolumbien werden Produkte nach Risiko und geltenden Regeln in die Klassen I, IIa, IIb und III eingeteilt. Die Klasse zeigt den Weg: Produkte der Klassen I und IIa, die keine kontrollierte Technologie sind, brauchen eine automatische Gesundheitsregistrierung, und Produkte der Klassen IIb und III, die keine kontrollierte Technologie sind, eine Gesundheitsregistrierung mit technischer Bewertung. Biomedizinische Geräte kontrollierter Technologie, einschließlich gebrauchter oder wiederaufbereiteter Geräte, brauchen eine Vermarktungserlaubnis. Die Klasse erklärt der Hersteller. „Automatisch“ heißt nicht, dass die Unterlagen später ungeprüft bleiben.',
    },
    {
      q: 'Wie lange dauert die Registrierung?',
      a: 'Es gibt keine einheitliche und keine garantierte Frist. Klasse, Qualität des Dossiers und Rückfragen der Behörde spielen eine Rolle. Der orientierende Zeitplan im Angebot beschreibt die Vorbereitung der Leistung von I-ME. Er ist nicht das Datum, an dem INVIMA die Registrierung ausstellt.',
    },
    {
      q: 'Was kostet es?',
      a: 'Diese Seite nennt keine Beträge. Die amtlichen INVIMA-Gebühren sind vom Service von I-ME getrennt. Das Honorar für die Begleitung wird im Angebot bestätigt, nach Produkt, Modellen und Unterlagen.',
    },
    {
      q: 'Wie lange gilt die Registrierung?',
      a: 'Die FAQ von INVIMA nennt eine Gültigkeit von 10 Jahren für Medizinprodukte und biomedizinische Geräte, gestützt auf das Dekret 4725 von 2005. Das ist ein Orientierungswert und wird an der geltenden Regel und am konkreten Akt bestätigt.',
    },
    {
      q: 'Wie wird die Registrierung verlängert oder geändert?',
      a: 'Verlängerung und Änderungen folgen den geltenden Regeln und müssen in dem Status eingereicht werden, den diese Regeln verlangen. Zeitpunkt und Unterlagen werden im Angebot bestätigt. Wir veröffentlichen keinen festen Kalender.',
    },
    {
      q: 'Kann ich den Importeur wechseln?',
      a: 'Importrechte und Inhaberschaft sind verschiedene Dinge: Der Hersteller kann mehrere Importeure unter derselben Registrierung autorisieren. In vielen Fällen können Importeure durch eine Änderung der Registrierung ergänzt oder gewechselt werden. Der geltende Akt und die Unterlagen des neuen Importeurs müssen geprüft werden. I-ME bewertet diesen Wechsel, wenn er Teil des Service ist.',
    },
    {
      q: 'Auf wessen Namen stellt INVIMA die Registrierung aus?',
      a: 'INVIMA stellt die Registrierung auf den Namen des Inhabers aus. Wer das Verfahren führt, wird dadurch nicht Eigentümer der Registrierung, und eine Registrierung aus einem anderen Land wird nicht nach Kolumbien übertragen.',
    },
    {
      q: 'Können mehrere Modelle in einer Registrierung stehen?',
      a: 'Mehrere Modelle können in einer Registrierung stehen, wenn sie Inhaber, Hersteller, Risikoklasse, Gattungsbezeichnung und Zweckbestimmung teilen und ihre Unterschiede die Sicherheit nicht berühren (Dekret 4725 von 2005, Art. 28, und Rundschreiben 500-1298-2013). Sonst braucht jedes Modell seine eigene Registrierung.',
    },
    {
      q: 'Garantiert I-ME die Zulassung?',
      a: 'Nein. I-ME bereitet die Einreichung vor und begleitet sie. Die Entscheidung trifft INVIMA. Wir versprechen keine Zulassung, keine Fristen und kein regulatorisches Ergebnis.',
    },
    {
      q: 'Vertreibt oder verkauft I-ME meine Geräte auch in Kolumbien?',
      a: 'I-ME ist Importeur und Händler biomedizinischer Geräte. I-ME möchte ein weiterer Händler sein, kein exklusiver, damit die Marke des Herstellers in Kolumbien so weit wie möglich wachsen kann. Der Vertrieb wird getrennt von der Registrierung bewertet und ersetzt sie nicht. I-ME ist nicht Eigentümer der Registrierung der Marke.',
    },
  ],
  guidesTitle: 'Informationsleitfäden',
  guides: GUIDES_DE,
  formTitle: 'Bewertung Ihres Produkts anfragen',
  formIntro:
    'Nennen Sie Unternehmen, Land, Hersteller, Produktart und Modelle. Wir antworten mit dem möglichen Umfang und dem nächsten Schritt. Das Angebot bestätigt den Service.',
  closeTitle: 'Sprechen wir über Ihr Produkt',
  closeBody:
    'International Medical Enterprise IME S.A.S. · CR 43 A 1 50, Medellín · +57 313 724 7353 · info@i-me.com.co · NIT 901871720-1',
  companyLine: 'Sitz in Medellín. Kontakt über Formular, E-Mail oder WhatsApp.',
  langNavLabel: 'Sprache dieser Seite',
  form: {
    legend: 'Hersteller und Produkt',
    name: 'Name',
    company: 'Unternehmen',
    country: 'Land',
    countryPlaceholder: 'z. B. China, Deutschland, Japan…',
    email: 'Geschäftliche E-Mail',
    phone: 'Telefon oder WhatsApp',
    manufacturer: 'Hersteller / Marke',
    productType: 'Produktart',
    productPlaceholder: 'z. B. Patientenmonitor, Autoklav…',
    skus: 'Modelle oder Referenzen',
    skusPlaceholder: 'z. B. 3, 12, 40…',
    requestType: 'Art der Anfrage',
    select: 'Bitte wählen…',
    timeline: 'Zeitraum',
    timeline03: '0–3 Monate',
    timeline412: '4–12 Monate',
    timelineExplore: 'Frühe Prüfung',
    message: 'Nachricht',
    messagePlaceholder:
      'Zweckbestimmung, CE, FDA oder Freiverkaufszertifikat und vorhandene Unterlagen…',
    consentBefore:
      'Ich stimme der Kontaktaufnahme zu dieser regulatorischen Bewertung zu, gemäß der ',
    privacy: 'Datenschutzerklärung',
    consentAnd: ' und der ',
    habeas: 'Einwilligung zu personenbezogenen Daten',
    consentAfter: '.',
    whatsappFallback: 'WhatsApp öffnen',
    aria: 'Formular zur INVIMA-Herstellerbewertung',
  },
  projectOptions: [
    { value: 'evaluacion_producto', label: 'Produktbewertung / regulatorischer Weg' },
    { value: 'cotizar_acompanamiento', label: 'Angebot für INVIMA-Begleitung' },
    { value: 'esquema_importador', label: 'Inhaber / Importeur / CCAA festlegen' },
    { value: 'expediente', label: 'Dossier prüfen oder vorbereiten' },
  ],
};

export const KO: InvimaLandingCopy = {
  heroAlt: 'INVIMA 등록을 위해 준비하는 기술 문서와 의료기기',
  title: '해외 제조사를 위한 INVIMA 의료기기 등록 서비스',
  description:
    '콜롬비아에서 의료기기와 생체의공학 장비를 판매하려는 해외 제조사를 위한 INVIMA 위생 등록 서비스입니다. 제품 초기 평가를 요청할 수 있습니다.',
  h1: '해외 의료기기 제조사를 위한 INVIMA 등록 서비스',
  lead: 'I-ME는 중국을 비롯한 해외 제조사가 콜롬비아에서 의료기기와 생체의공학 장비를 판매하도록 돕습니다. 서비스는 제품 평가, 서류, 등록 명의자·수입자·CCAA 선택지를 다룹니다. 결정은 INVIMA가 합니다.',
  primaryCta: '제품 평가 요청',
  whatsappCta: 'WhatsApp +57 313 724 7353',
  whatsappPrefill:
    '안녕하세요. 의료기기 제조사입니다. 제품의 INVIMA 등록을 I-ME에 평가받고 싶습니다.',
  trust: [
    'International Medical Enterprise IME S.A.S.',
    'NIT 901871720-1',
    'CR 43 A 1 50, 메데인',
    '생체의공학 장비 수입·유통',
  ],
  audienceTitle: '이 서비스가 필요한 경우',
  audience: [
    {
      title: '콜롬비아에 거점이 없는 제조사',
      body: '국외에서 생산하며, 판매 전에 등록, 명의자, 수입자 경로를 정리해야 합니다.',
    },
    {
      title: '유통사를 통해 판매하는 제조사',
      body: '제3자를 통해 시장에 나가 있으며, 등록 명의자와 수입 구조를 확인하려는 경우입니다.',
    },
    {
      title: '등록이 제3자 명의인 경우',
      body: '등록은 있으나 제조사 명의가 아닙니다. 사안별로 명의자와 수입자 선택지를 검토합니다.',
    },
    {
      title: '먼저 콜롬비아, 이후 인근 시장',
      body: '콜롬비아를 첫 시장으로 삼으려는 경우입니다. 콜롬비아 등록은 콜롬비아에서 효력이 있습니다. 다른 나라의 범위는 제안서에서 확인합니다.',
    },
  ],
  servicesTitle: 'I-ME가 하는 일',
  servicesIntro:
    '정확한 범위는 제품, 모델, 보유 서류를 확인한 뒤 정합니다. 이 페이지에는 비용을 게시하지 않습니다.',
  services: [
    {
      title: '등록 명의자',
      body: '제조사가 명의자가 될 수 있는지, 신청에 어떤 현지 당사자가 필요한지 검토합니다.',
    },
    { title: '수입자', body: '수입자의 역할과 명의자 및 콜롬비아 반입과의 관계를 정리합니다.' },
    {
      title: 'CCAA',
      body: 'CCAA는 INVIMA가 발급하는 보관·조정 능력 증명(CCAA)입니다. 의료기기를 수입하고 판매하는 사업장은 보관·조정 능력 요건을 충족해야 합니다.',
    },
    {
      title: '분류와 경로',
      body: '등급이 경로를 가리킵니다. 관리 기술에 해당하지 않는 I 및 IIa 등급 기기는 자동 위생 등록이 필요하고, 관리 기술에 해당하지 않는 IIb 및 III 등급 기기는 기술 평가를 거친 위생 등록이 필요합니다. 중고 또는 재생 장비를 포함한 관리 기술 생체의공학 장비는 판매 허가가 필요합니다. 등급은 제조사가 신고합니다.',
    },
    {
      title: '신청 서류',
      body: '보유 서류와 부족한 부분을 확인하고, 제출 전에 서류를 준비합니다.',
    },
    { title: '갱신과 변경', body: '합의된 범위에서 등록 갱신과 변경을 지원합니다.' },
    {
      title: '수입자 변경',
      body: '등록과 현행 규칙이 허용하면, 변경 절차로 수입자를 추가하거나 바꾸는 방법을 검토합니다.',
    },
  ],
  processTitle: '진행 방식',
  process: [
    { title: '진단', body: '제조사, 국가, 제품 유형, 모델, 이미 보유한 증명서를 보내 주십시오.' },
    {
      title: '분류와 경로',
      body: '예상 등급과 검토할 등록 경로를 확인합니다. 안내이며 INVIMA의 결정이 아닙니다.',
    },
    {
      title: '서류 검토',
      body: '자유판매증명 등 증명서, 제조사 권한, 품질, 기술 자료, 표시를 사안 요건과 대조합니다.',
    },
    {
      title: '준비와 제출',
      body: '제안 범위에서 서류를 준비하고 명의자, 수입자, 제출을 조율합니다.',
    },
    {
      title: '후속 대응',
      body: '합의된 보완 요청에 대응합니다. 당국의 기한은 I-ME가 정하지 않습니다.',
    },
  ],
  chinaTitle: '중국에서 제조하는 경우',
  chinaBody:
    '콜롬비아에서 판매하려면 INVIMA 등록이 필요하지만 현지 팀이 없는 제조사가 많습니다. 출발점은 구체 제품이며, 일반 서식이 아닙니다.',
  chinaPoints: [
    '모델, 사용 목적, CE·FDA 등 기존 판매 증명 여부를 알려 주십시오.',
    '자유판매증명처럼 외국에서 발급된 공식 서류는 아포스티유 또는 영사 인증과 합법화가 필요하며, 스페인어가 아니면 공식 번역이 필요합니다.',
    '상담은 영어와 스페인어로 진행합니다. 기술 자료를 받기 전에 비밀유지계약(NDA)을 체결할 수 있습니다. 제출 언어는 절차 요건을 따릅니다.',
    '첫 단계는 평가입니다. 범위, 명의자와 수입자 구성, 제안은 그 다음에 확정합니다.',
  ],
  rolesTitle: '명의자, 수입자, CCAA',
  rolesBody: [
    '명의자는 위생 등록에 기재된 당사자입니다. 제조사는 장비를 생산합니다. 수입자는 제품을 콜롬비아로 반입합니다. 이 역할은 같을 수도, 다를 수도 있습니다.',
    '명의자와 수입자는 처음부터 정해야 합니다. 그에 따라 서류와 권한 서한이 달라지기 때문입니다. I-ME는 수입자이자 유통사로, 필요하면 등록 명의자로 참여할 수 있습니다. I-ME는 독점 유통사가 아니라 또 하나의 유통사가 되고자 합니다. 제조사 브랜드가 콜롬비아에서 가능한 한 성장하도록 하기 위해서입니다. I-ME는 브랜드 등록의 소유자가 아닙니다.',
    'CCAA는 INVIMA가 발급하는 보관·조정 능력 증명(CCAA)입니다. 의료기기를 수입하고 판매하는 사업장은 보관·조정 능력 요건을 충족해야 합니다. I-ME는 CCAA(보관·조정 능력 증명)를 보유하고 있습니다. 수입 구성에 특별한 사정이 있으면 제품과 현행 규칙에 비추어 확인합니다.',
  ],
  docsTitle: '자주 요청되는 서류',
  docsIntro:
    '참고 목록입니다. 모든 제품이 같은 서류를 요구하지는 않습니다. 최종 목록은 평가에서 확인합니다.',
  docs: [
    '자유판매증명에는 모델과 제조사가 정확히 기재되어야 합니다. 원산국 관할 당국이 발급합니다. 제품이 원산국에서 판매되지 않으면 참조국 증명 또는 규칙이 인정하는 관할 당국 문서. 수출 증명은 자유판매증명을 대체하지 않습니다.',
    '명의자가 제조사 본인이 아닐 때의 제조사 권한 또는 위임.',
    '사안이 요구하는 경우의 제조사 품질 증명.',
    '제품 기술 자료와 사용 목적.',
    '표시와 사용 설명. 포장 표시에는 요구되는 최소 정보를 스페인어로 적어야 하고, 첨부 문서가 있으면 스페인어여야 합니다. 수입 장비의 경우 표시, 포장 또는 사용 설명에 수입자 또는 제조사가 권한을 준 대리인의 이름과 주소도 포함해야 합니다.',
  ],
  faqTitle: '자주 묻는 질문',
  faqs: [
    {
      q: '해외 제조사가 위생 등록 명의자가 될 수 있습니까?',
      a: '해외 제조사는 시행령이 명시하지 않았더라도 실무상 명의자로 기재될 수 있습니다. 콜롬비아에서 판매하려면 제조사가 수입하거나 판매하는 자에게 권한을 주어야 하며, 보통 콜롬비아의 사업장입니다. I-ME는 평가에서 그 경로를 확인합니다.',
    },
    {
      q: '콜롬비아에 회사나 수입자가 필요합니까?',
      a: '콜롬비아에서 수입하고 판매하려면 보통 허가된 수입자가 필요합니다. 명의자나 대리인으로 현지 법인도 필요한지는 평가에서 정합니다. 모든 제조사에 같은 구성은 없습니다.',
    },
    {
      q: 'CCAA란 무엇이며 누가 보유해야 합니까?',
      a: 'CCAA는 INVIMA가 발급하는 보관·조정 능력 증명(CCAA)입니다. 의료기기를 수입하고 판매하는 사업장은 보관·조정 능력 요건을 충족해야 합니다. I-ME는 CCAA(보관·조정 능력 증명)를 보유하고 있습니다. 수입 구성에 특별한 사정이 있으면 제품과 현행 규칙에 비추어 확인합니다.',
    },
    {
      q: '어떤 서류가 필요하고 어떤 언어입니까?',
      a: '일반적으로 자유판매증명, 제조사 권한, 기술 근거, 제품 정보가 포함됩니다. 신청 서류는 스페인어입니다. 공식 서류가 스페인어가 아니면 공식 번역이 필요합니다. 기술 또는 과학 정보는 스페인어 공식 번역을 붙여 영어로 제출할 수 있습니다. 정확한 목록은 제품별로 확인합니다.',
    },
    {
      q: '서류에 아포스티유가 필요합니까?',
      a: '자유판매증명처럼 외국에서 발급된 공식 서류는 아포스티유 또는 영사 인증과 합법화가 필요하며, 스페인어가 아니면 공식 번역이 필요합니다.',
    },
    {
      q: '이미 FDA나 CE가 있어도 INVIMA 등록이 필요합니까?',
      a: 'FDA나 CE는 근거가 될 수 있지만 INVIMA 등록을 대체하지 않으며, 그것만으로 간이 경로가 열리지도 않습니다. 각 제품은 콜롬비아 현행 규칙으로 평가합니다.',
    },
    {
      q: '제품은 어떻게 분류됩니까?',
      a: '콜롬비아에서는 위험과 적용 규칙에 따라 I, IIa, IIb, III 등급으로 나뉩니다. 등급이 경로를 가리킵니다. 관리 기술에 해당하지 않는 I 및 IIa 등급 기기는 자동 위생 등록이 필요하고, 관리 기술에 해당하지 않는 IIb 및 III 등급 기기는 기술 평가를 거친 위생 등록이 필요합니다. 중고 또는 재생 장비를 포함한 관리 기술 생체의공학 장비는 판매 허가가 필요합니다. 등급은 제조사가 신고합니다. “자동”은 이후 검토가 없다는 뜻이 아닙니다.',
    },
    {
      q: '등록에는 얼마나 걸립니까?',
      a: '단일 기간도, 보장된 기간도 없습니다. 등급, 서류 품질, 당국 질의가 영향을 줍니다. 제안서의 참고 일정은 I-ME 서비스 준비를 설명합니다. INVIMA가 등록을 발급하는 날짜가 아닙니다.',
    },
    {
      q: '비용은 얼마입니까?',
      a: '이 페이지에는 금액을 게시하지 않습니다. INVIMA 공식 수수료는 I-ME 서비스와 별개입니다. 지원 비용은 제품, 모델, 서류에 따라 제안서에서 확인합니다.',
    },
    {
      q: '등록 유효 기간은 얼마입니까?',
      a: 'INVIMA FAQ는 2005년 법령 4725에 근거해 의료기기와 생체의공학 장비의 유효 기간을 10년으로 안내합니다. 참고 정보이며, 현행 규칙과 개별 처분으로 확인합니다.',
    },
    {
      q: '등록 갱신이나 변경은 어떻게 합니까?',
      a: '갱신과 변경은 현행 규칙을 따르며, 규칙이 요구하는 등록 상태에서 진행해야 합니다. 시기와 서류는 제안서에서 확인합니다. 고정 일정은 게시하지 않습니다.',
    },
    {
      q: '수입자를 바꿀 수 있습니까?',
      a: '수입 권한과 명의는 서로 다릅니다. 제조사는 같은 등록 아래 여러 수입자에게 권한을 줄 수 있습니다. 많은 경우 등록 변경으로 수입자를 추가하거나 바꿀 수 있습니다. 현행 처분과 새 수입자 서류를 확인해야 합니다. 서비스 범위에 포함되면 I-ME가 그 변경을 평가합니다.',
    },
    {
      q: 'INVIMA는 누구 명의로 등록을 발급합니까?',
      a: 'INVIMA는 명의자 이름으로 등록을 발급합니다. 절차를 진행하는 쪽이 등록의 소유자가 되지 않으며, 다른 나라의 등록이 콜롬비아로 이전되지 않습니다.',
    },
    {
      q: '여러 모델을 하나의 등록에 넣을 수 있습니까?',
      a: '명의자, 제조사, 위험 등급, 일반 명칭, 사용 목적이 같고 차이가 안전에 영향을 주지 않으면 여러 모델을 하나의 등록에 넣을 수 있습니다(2005년 법령 4725 제28조 및 회람 500-1298-2013). 그렇지 않으면 모델마다 각각의 등록이 필요합니다.',
    },
    {
      q: 'I-ME가 승인을 보장합니까?',
      a: '아닙니다. I-ME는 신청을 준비하고 지원합니다. 결정은 INVIMA가 합니다. 승인, 기간, 규제 결과를 약속하지 않습니다.',
    },
    {
      q: 'I-ME가 콜롬비아에서 장비 판매도 합니까?',
      a: 'I-ME는 생체의공학 장비의 수입자이자 유통사입니다. 독점 유통사가 아니라 또 하나의 유통사가 되고자 합니다. 제조사 브랜드가 콜롬비아에서 가능한 한 성장하도록 하기 위해서입니다. 유통은 등록과 별도로 평가하며 등록을 대체하지 않습니다. I-ME는 브랜드 등록의 소유자가 아닙니다.',
    },
  ],
  guidesTitle: '안내 자료',
  guides: GUIDES_KO,
  formTitle: '제품 평가를 요청하십시오',
  formIntro:
    '회사, 국가, 제조사, 제품 유형, 모델을 적어 주십시오. 가능한 범위와 다음 단계를 회신합니다. 서비스 내용은 제안서에서 확정합니다.',
  closeTitle: '제품에 대해 알려 주십시오',
  closeBody:
    'International Medical Enterprise IME S.A.S. · CR 43 A 1 50, Medellín · +57 313 724 7353 · info@i-me.com.co · NIT 901871720-1',
  companyLine: '사무소는 메데인에 있습니다. 양식, 이메일, WhatsApp으로 연락할 수 있습니다.',
  langNavLabel: '이 페이지의 언어',
  form: {
    legend: '제조사와 제품',
    name: '이름',
    company: '회사',
    country: '국가',
    countryPlaceholder: '예: 중국, 독일, 일본…',
    email: '회사 이메일',
    phone: '전화 또는 WhatsApp',
    manufacturer: '제조사 / 브랜드',
    productType: '제품 유형',
    productPlaceholder: '예: 환자 모니터, 멸균기…',
    skus: '모델 또는 참조',
    skusPlaceholder: '예: 3, 12, 40…',
    requestType: '요청 유형',
    select: '선택…',
    timeline: '일정',
    timeline03: '0–3개월',
    timeline412: '4–12개월',
    timelineExplore: '초기 검토',
    message: '메시지',
    messagePlaceholder: '사용 목적, CE, FDA 또는 자유판매증명, 준비된 자료…',
    consentBefore: '이 규제 평가에 대한 연락에 동의하며, ',
    privacy: '개인정보 처리방침',
    consentAnd: ' 및 ',
    habeas: '개인정보 동의',
    consentAfter: '를 따릅니다.',
    whatsappFallback: 'WhatsApp 열기',
    aria: 'INVIMA 제조사 평가 양식',
  },
  projectOptions: [
    { value: 'evaluacion_producto', label: '제품 평가 / 등록 경로' },
    { value: 'cotizar_acompanamiento', label: 'INVIMA 지원 견적' },
    { value: 'esquema_importador', label: '명의자 / 수입자 / CCAA 정리' },
    { value: 'expediente', label: '서류 검토 또는 준비' },
  ],
};
