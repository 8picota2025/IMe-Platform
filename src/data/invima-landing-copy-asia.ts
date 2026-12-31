/**
 * Copias JA, DE y KO de la landing INVIMA para fabricantes.
 * La versión china vive en su propio archivo y no se genera desde aquí.
 */
import type { InvimaLandingCopy } from './invima-landing-copy';

const GUIDES_EN = [
  { title: 'INVIMA guides (English)', href: '/en/knowledge/topic/invima-regulation/' },
  {
    title: 'INVIMA registration for biomedical equipment (English)',
    href: '/en/knowledge/invima-registration-biomedical-equipment/',
  },
  {
    title: 'INVIMA checklist for buying equipment (English)',
    href: '/en/knowledge/invima-checklist-buying-medical-equipment/',
  },
];

export const JA: InvimaLandingCopy = {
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
      body: '輸入者に保管・保管条件の能力証明が必要か、案件に当てはまる例外があるかを確認します。',
    },
    { title: '分類と経路', body: 'リスククラスと、通常の経路が自動登録か審査登録かを案内します。' },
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
    'スペイン語以外の書類は、通常、公式翻訳が必要です。認証やアポスティーユは書類ごとに確認します。',
    '対応言語は英語とスペイン語です。技術資料を受け取る前に、秘密保持契約（NDA）を締結できます。申請言語は手続きの要件に従います。',
    '最初の一歩は評価です。範囲、名義人と輸入者の組み立て、提案はその後に確定します。',
  ],
  rolesTitle: '名義人、輸入者、CCAA',
  rolesBody: [
    '名義人は衛生登録に記載される当事者です。メーカーは機器を製造します。輸入者は製品をコロンビアに持ち込みます。これらの役割は同じ当事者のことも、別の当事者のこともあります。',
    '海外メーカーは、販売前に名義人と輸入者を決める必要があるのが一般的です。I-ME は、名義人、代表、輸入者として関与できるかを評価できます。可否は提案で確認し、このページでは断定しません。',
    'CCAA は保管・保管条件の能力証明です。多くの場合、輸入者が有効な証明を持つ必要があります。例外は製品と適用規則に照らして確認します。',
  ],
  docsTitle: 'よく求められる書類',
  docsIntro:
    '参考リストです。すべての製品が同じ書類を求めるわけではありません。最終リストは評価で確認します。',
  docs: [
    '自由販売証明、またはその原産地の手続きが認める他の証明。',
    '名義人がメーカー自身でない場合の、メーカー授権または委任。',
    '案件が求める場合の、メーカーの品質証明。',
    '製品の技術資料と使用目的。',
    '表示と取扱説明。コロンビアでは通常スペイン語が求められ、製品ごとに確認します。',
  ],
  faqTitle: 'よくある質問',
  faqs: [
    {
      q: '海外メーカーは衛生登録の名義人になれますか？',
      a: '現行規則と案件によります。海外メーカーが名義人として記載されるには、コロンビア側の当事者が必要になる場合があります。I-ME は評価でその経路を確認します。製品と書類を見る前に結果は述べません。',
    },
    {
      q: 'コロンビアに会社や輸入者が必要ですか？',
      a: 'コロンビアで輸入・販売するには、通常、認められた輸入者が必要です。名義人や代表として現地法人も必要かは、評価で決めます。すべてのメーカーに共通する組み立てはありません。',
    },
    {
      q: 'CCAA とは何ですか。誰が持つ必要がありますか？',
      a: 'CCAA は保管・保管条件の能力証明です。多くの場合、輸入者が持つ必要があります。例外もあります。I-ME は、製品と輸入の組み立てに当てはまるかを確認します。',
    },
    {
      q: 'どの書類が必要で、何語ですか？',
      a: '一般的には自由販売証明または同等の証明、メーカー授権、技術的根拠、製品情報が含まれます。申請書類はスペイン語です。書類がスペイン語でない場合、通常は公式翻訳が求められます。正確なリストは製品ごとに確認します。',
    },
    {
      q: '書類にアポスティーユは必要ですか？',
      a: '外国の書類は、原産国と書類の種類により、アポスティーユまたは領事認証が必要なことが一般的です。実際のファイルを確認します。すべての原産地に同じ規則は示しません。',
    },
    {
      q: 'すでに FDA や CE がある場合も INVIMA 登録は必要ですか？',
      a: 'FDA や CE は根拠になり得ますが、INVIMA 登録の代わりにはならず、それだけで簡易経路にもなりません。各製品はコロンビアの現行規則で評価します。',
    },
    {
      q: '製品はどのように分類されますか？',
      a: 'コロンビアでは、リスクと適用規則によりクラス I、IIa、IIb、III に分かれます。クラスは、通常の経路が自動登録か審査登録かを示します。「自動」は、その後の確認がないという意味ではありません。クラスは評価で確認します。',
    },
    {
      q: '登録にはどのくらいかかりますか？',
      a: '単一の期間も、保証された期間もありません。クラス、書類の質、当局の照会が影響します。目安の日程は、製品を確認したあとの提案で示します。',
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
      a: '多くの場合、登録の変更により輸入者を追加または変更できます。現行の処分と新しい輸入者の書類を確認する必要があります。サービス範囲に含まれる場合、I-ME がその変更を評価します。',
    },
    {
      q: 'I-ME は承認を保証しますか？',
      a: 'いいえ。I-ME は申請の準備と支援を行います。判断は INVIMA が行います。承認、期間、規制上の結果は約束しません。',
    },
    {
      q: 'I-ME はコロンビアで機器の販売もしますか？',
      a: 'I-ME は生物医学機器の輸入者であり販売者です。販売は登録とは別に評価し、登録の代わりにはなりません。両方が必要な場合は提案で扱います。',
    },
  ],
  guidesTitle: '参考ガイド',
  guides: GUIDES_EN,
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
      title: 'Registrierung auf einen Dritten',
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
      body: 'Wir prüfen, ob der Importeur ein Zertifikat über Lager- und Konditionierungskapazität braucht und welche Ausnahmen greifen können.',
    },
    {
      title: 'Klassifizierung und Weg',
      body: 'Wir ordnen die Risikoklasse ein und ob der übliche Weg eine automatische oder eine geprüfte Registrierung ist.',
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
    'Unterlagen, die nicht auf Spanisch sind, brauchen in der Regel eine amtliche Übersetzung. Legalisation oder Apostille prüfen wir Dokument für Dokument.',
    'Die Betreuung erfolgt auf Englisch und Spanisch. Vor dem Erhalt technischer Unterlagen bieten wir eine Geheimhaltungsvereinbarung (NDA) an. Die Einreichung erfolgt in der Sprache, die das Verfahren verlangt.',
    'Der erste Schritt ist die Bewertung. Umfang, Inhaber- und Importeur-Aufbau und das Angebot werden danach bestätigt.',
  ],
  rolesTitle: 'Inhaber, Importeur und CCAA',
  rolesBody: [
    'Der Inhaber ist die Partei auf der Gesundheitsregistrierung. Der Hersteller fertigt das Gerät. Der Importeur bringt das Produkt nach Kolumbien. Diese Rollen können zusammenfallen oder getrennt sein.',
    'Ein ausländischer Hersteller muss Inhaber und Importeur in der Regel vor dem Verkauf festlegen. I-ME kann prüfen, ob es als Inhaber, Vertreter oder Importeur auftritt. Das wird im Angebot bestätigt, nicht auf dieser Seite.',
    'CCAA ist das Zertifikat über Lager- und Konditionierungskapazität. In vielen Fällen muss der Importeur ein gültiges Zertifikat haben. Ausnahmen prüfen wir am Produkt und an den geltenden Regeln.',
  ],
  docsTitle: 'Übliche Unterlagen',
  docsIntro:
    'Die Liste ist orientierend. Nicht jedes Produkt braucht dieselben Unterlagen. Die endgültige Liste wird in der Bewertung bestätigt.',
  docs: [
    'Freiverkaufszertifikat oder ein anderes Zertifikat, das das Verfahren für diese Herkunft akzeptiert.',
    'Herstellerautorisierung oder Vollmacht, wenn der Inhaber nicht der Hersteller ist.',
    'Qualitätszertifikate des Herstellers, wenn der Fall sie verlangt.',
    'Technische Unterlagen und Zweckbestimmung.',
    'Kennzeichnung und Gebrauchsanweisung. In Kolumbien werden sie in der Regel auf Spanisch verlangt; das wird je Produkt bestätigt.',
  ],
  faqTitle: 'Häufige Fragen',
  faqs: [
    {
      q: 'Kann ein ausländischer Hersteller Inhaber der Gesundheitsregistrierung sein?',
      a: 'Das hängt von den geltenden Regeln und vom Fall ab. Ein ausländischer Hersteller kann eine Partei in Kolumbien brauchen, um als Inhaber genannt zu werden. I-ME prüft diesen Weg in der Bewertung. Wir nennen kein Ergebnis, bevor wir Produkt und Unterlagen gesehen haben.',
    },
    {
      q: 'Brauche ich ein Unternehmen oder einen Importeur in Kolumbien?',
      a: 'Für Einfuhr und Verkauf in Kolumbien ist in der Regel ein zugelassener Importeur nötig. Ob zusätzlich ein lokales Unternehmen als Inhaber oder Vertreter nötig ist, wird in der Bewertung festgelegt. Es gibt kein einheitliches Modell für alle Hersteller.',
    },
    {
      q: 'Was ist das CCAA und wer muss es haben?',
      a: 'CCAA ist das Zertifikat über Lager- und Konditionierungskapazität. In vielen Fällen muss der Importeur es haben. Es gibt Ausnahmen. I-ME prüft, ob es auf Ihr Produkt und Ihren Importaufbau zutrifft.',
    },
    {
      q: 'Welche Unterlagen brauche ich und in welcher Sprache?',
      a: 'Üblich sind Freiverkaufszertifikat oder gleichwertiger Nachweis, Herstellerautorisierung, technische Belege und Produktdaten. Das Dossier wird auf Spanisch eingereicht. Ist ein Dokument nicht auf Spanisch, wird in der Regel eine amtliche Übersetzung verlangt. Die genaue Liste wird je Produkt bestätigt.',
    },
    {
      q: 'Müssen die Unterlagen apostilliert werden?',
      a: 'Ausländische Unterlagen brauchen in der Regel eine Apostille oder eine konsularische Legalisation, je nach Herkunftsland und Dokument. Wir prüfen die konkreten Dateien. Wir geben keine einheitliche Regel für jede Herkunft.',
    },
    {
      q: 'Wenn ich schon FDA oder CE habe, brauche ich trotzdem die INVIMA-Registrierung?',
      a: 'FDA oder CE können als Beleg dienen, ersetzen aber nicht die INVIMA-Registrierung und eröffnen allein keinen verkürzten Weg. Jedes Produkt wird nach den geltenden kolumbianischen Regeln bewertet.',
    },
    {
      q: 'Wie wird mein Produkt klassifiziert?',
      a: 'In Kolumbien werden Produkte nach Risiko und geltenden Regeln in die Klassen I, IIa, IIb und III eingeteilt. Die Klasse zeigt, ob der übliche Weg eine automatische oder eine geprüfte Registrierung ist. „Automatisch“ heißt nicht, dass die Unterlagen später ungeprüft bleiben. Die Klasse wird in der Bewertung bestätigt.',
    },
    {
      q: 'Wie lange dauert die Registrierung?',
      a: 'Es gibt keine einheitliche und keine garantierte Frist. Klasse, Qualität des Dossiers und Rückfragen der Behörde spielen eine Rolle. Ein orientierender Zeitplan wird im Angebot bestätigt, nachdem wir Ihr Produkt gesehen haben.',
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
      a: 'In vielen Fällen können Importeure durch eine Änderung der Registrierung ergänzt oder gewechselt werden. Der geltende Akt und die Unterlagen des neuen Importeurs müssen geprüft werden. I-ME bewertet diesen Wechsel, wenn er Teil des Service ist.',
    },
    {
      q: 'Garantiert I-ME die Zulassung?',
      a: 'Nein. I-ME bereitet die Einreichung vor und begleitet sie. Die Entscheidung trifft INVIMA. Wir versprechen keine Zulassung, keine Fristen und kein regulatorisches Ergebnis.',
    },
    {
      q: 'Vertreibt oder verkauft I-ME meine Geräte auch in Kolumbien?',
      a: 'I-ME ist Importeur und Händler biomedizinischer Geräte. Der Vertrieb wird getrennt von der Registrierung bewertet und ersetzt sie nicht. Wenn Ihr Projekt beides verbindet, behandeln wir das im Angebot.',
    },
  ],
  guidesTitle: 'Informationsleitfäden',
  guides: GUIDES_EN,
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
      body: '수입자에게 보관·보관 조건 능력 증명이 필요한지, 사안에 해당하는 예외가 있는지 검토합니다.',
    },
    {
      title: '분류와 경로',
      body: '위험 등급과 일반 경로가 자동 등록인지 심사 등록인지 안내합니다.',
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
    '스페인어가 아닌 서류는 보통 공식 번역이 필요합니다. 인증이나 아포스티유는 서류별로 확인합니다.',
    '상담은 영어와 스페인어로 진행합니다. 기술 자료를 받기 전에 비밀유지계약(NDA)을 체결할 수 있습니다. 제출 언어는 절차 요건을 따릅니다.',
    '첫 단계는 평가입니다. 범위, 명의자와 수입자 구성, 제안은 그 다음에 확정합니다.',
  ],
  rolesTitle: '명의자, 수입자, CCAA',
  rolesBody: [
    '명의자는 위생 등록에 기재된 당사자입니다. 제조사는 장비를 생산합니다. 수입자는 제품을 콜롬비아로 반입합니다. 이 역할은 같을 수도, 다를 수도 있습니다.',
    '해외 제조사는 보통 판매 전에 명의자와 수입자를 정해야 합니다. I-ME는 명의자, 대리인, 수입자로 참여할 수 있는지 평가할 수 있습니다. 가능 여부는 제안서에서 확인하며, 이 페이지에서 단정하지 않습니다.',
    'CCAA는 보관 및 보관 조건 능력 증명입니다. 많은 경우 수입자가 유효한 증명을 보유해야 합니다. 예외는 제품과 적용 규칙에 비추어 확인합니다.',
  ],
  docsTitle: '자주 요청되는 서류',
  docsIntro:
    '참고 목록입니다. 모든 제품이 같은 서류를 요구하지는 않습니다. 최종 목록은 평가에서 확인합니다.',
  docs: [
    '자유판매증명, 또는 해당 원산지 절차가 인정하는 다른 증명.',
    '명의자가 제조사 본인이 아닐 때의 제조사 권한 또는 위임.',
    '사안이 요구하는 경우의 제조사 품질 증명.',
    '제품 기술 자료와 사용 목적.',
    '표시와 사용 설명. 콜롬비아에서는 보통 스페인어가 요구되며, 제품별로 확인합니다.',
  ],
  faqTitle: '자주 묻는 질문',
  faqs: [
    {
      q: '해외 제조사가 위생 등록 명의자가 될 수 있습니까?',
      a: '현행 규칙과 사안에 따라 다릅니다. 해외 제조사가 명의자로 기재되려면 콜롬비아 측 당사자가 필요할 수 있습니다. I-ME는 평가에서 그 경로를 확인합니다. 제품과 서류를 보기 전에 결과를 말하지 않습니다.',
    },
    {
      q: '콜롬비아에 회사나 수입자가 필요합니까?',
      a: '콜롬비아에서 수입하고 판매하려면 보통 허가된 수입자가 필요합니다. 명의자나 대리인으로 현지 법인도 필요한지는 평가에서 정합니다. 모든 제조사에 같은 구성은 없습니다.',
    },
    {
      q: 'CCAA란 무엇이며 누가 보유해야 합니까?',
      a: 'CCAA는 보관 및 보관 조건 능력 증명입니다. 많은 경우 수입자가 보유해야 합니다. 예외도 있습니다. I-ME는 제품과 수입 구성에 해당하는지 확인합니다.',
    },
    {
      q: '어떤 서류가 필요하고 어떤 언어입니까?',
      a: '일반적으로 자유판매증명 또는 이에 준하는 증명, 제조사 권한, 기술 근거, 제품 정보가 포함됩니다. 신청 서류는 스페인어입니다. 서류가 스페인어가 아니면 보통 공식 번역이 요구됩니다. 정확한 목록은 제품별로 확인합니다.',
    },
    {
      q: '서류에 아포스티유가 필요합니까?',
      a: '외국 서류는 원산국과 서류 종류에 따라 아포스티유 또는 영사 인증이 필요한 경우가 많습니다. 실제 파일을 확인합니다. 모든 원산지에 같은 규칙을 제시하지 않습니다.',
    },
    {
      q: '이미 FDA나 CE가 있어도 INVIMA 등록이 필요합니까?',
      a: 'FDA나 CE는 근거가 될 수 있지만 INVIMA 등록을 대체하지 않으며, 그것만으로 간이 경로가 열리지도 않습니다. 각 제품은 콜롬비아 현행 규칙으로 평가합니다.',
    },
    {
      q: '제품은 어떻게 분류됩니까?',
      a: '콜롬비아에서는 위험과 적용 규칙에 따라 I, IIa, IIb, III 등급으로 나뉩니다. 등급은 일반 경로가 자동 등록인지 심사 등록인지를 보여 줍니다. “자동”은 이후 검토가 없다는 뜻이 아닙니다. 등급은 평가에서 확인합니다.',
    },
    {
      q: '등록에는 얼마나 걸립니까?',
      a: '단일 기간도, 보장된 기간도 없습니다. 등급, 서류 품질, 당국 질의가 영향을 줍니다. 참고 일정은 제품을 확인한 뒤 제안서에서 안내합니다.',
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
      a: '많은 경우 등록 변경으로 수입자를 추가하거나 바꿀 수 있습니다. 현행 처분과 새 수입자 서류를 확인해야 합니다. 서비스 범위에 포함되면 I-ME가 그 변경을 평가합니다.',
    },
    {
      q: 'I-ME가 승인을 보장합니까?',
      a: '아닙니다. I-ME는 신청을 준비하고 지원합니다. 결정은 INVIMA가 합니다. 승인, 기간, 규제 결과를 약속하지 않습니다.',
    },
    {
      q: 'I-ME가 콜롬비아에서 장비 판매도 합니까?',
      a: 'I-ME는 생체의공학 장비의 수입자이자 유통사입니다. 유통은 등록과 별도로 평가하며 등록을 대체하지 않습니다. 둘 다 필요하면 제안서에서 다룹니다.',
    },
  ],
  guidesTitle: '안내 자료',
  guides: GUIDES_EN,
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
